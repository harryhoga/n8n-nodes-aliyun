import axios from 'axios';
import type { IDataObject } from 'n8n-workflow';

import { TASK_ENDPOINT_BASE } from './endpoints';
import { isPlainObject } from './utils';
import type { EndpointConfig, SubmitOptions } from './types';

const DEFAULT_BASE_URL = 'https://dashscope.aliyuncs.com/api/v1';
const DEFAULT_POLL_INTERVAL = 2000;
const MIN_POLL_INTERVAL = 500;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type AxiosErrorLike = {
	isAxiosError?: boolean;
	response?: {
		status?: number;
		data?: unknown;
	};
	message?: string;
};

const isAxiosError = (error: unknown): error is AxiosErrorLike =>
	typeof error === 'object' && error !== null && (error as AxiosErrorLike).isAxiosError === true;

export class AliBailianApiError extends Error {
	readonly statusCode?: number;
	readonly data?: IDataObject;

	constructor(message: string, statusCode?: number, data?: IDataObject) {
		super(message);
		this.name = 'AliBailianApiError';
		this.statusCode = statusCode;
		this.data = data;
	}
}

export class AliBailianTaskError extends AliBailianApiError {
	constructor(
		message: string,
		readonly status: string,
		data: IDataObject,
	) {
		super(message, undefined, data);
		this.name = 'AliBailianTaskError';
	}
}

export class AliBailianClient {
	private readonly http;

	constructor(credentials: { apiKey: string; baseUrl?: string; timeout?: number }) {
		const baseUrl = (credentials.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, '');

		const headers: Record<string, string> = {
			Authorization: `Bearer ${credentials.apiKey}`,
			'Content-Type': 'application/json',
		};

		this.http = axios.create({
			baseURL: baseUrl,
			timeout: credentials.timeout ?? 30000,
			headers,
		});
	}

	getResolvedUrl(path: string): string {
		const base = this.http.defaults.baseURL ?? '';
		if (!path) return base;
		if (path.startsWith('http://') || path.startsWith('https://')) {
			return path;
		}
		const normalizedPath = path.startsWith('/') ? path : `/${path}`;
		return `${base}${normalizedPath}`;
	}

	async submit(
		config: EndpointConfig,
		payload: IDataObject,
		submitOptions: SubmitOptions,
	): Promise<IDataObject> {
		try {
			const response = await this.http.request<IDataObject>({
				method: config.method,
				url: config.path,
				data: payload,
				headers: config.requiresAsyncHeader ? { 'X-DashScope-Async': 'enable' } : undefined,
			});

			const data = (response.data ?? {}) as IDataObject;

			if (!config.expectsTask || !submitOptions.waitForTask) {
				return data;
			}

			const taskId = this.extractTaskId(data);
			if (!taskId) {
				return data;
			}

			return await this.pollTask(taskId, submitOptions.pollInterval, submitOptions.maxWaitSeconds);
		} catch (error) {
			throw this.wrapAxiosError(error);
		}
	}

	async getTask(taskId: string): Promise<IDataObject> {
		try {
			const response = await this.http.get<IDataObject>(`${TASK_ENDPOINT_BASE}/${taskId}`);
			return (response.data ?? {}) as IDataObject;
		} catch (error) {
			throw this.wrapAxiosError(error);
		}
	}

	async pollTask(
		taskId: string,
		pollInterval: number,
		maxWaitSeconds: number,
	): Promise<IDataObject> {
		const interval = Math.max(MIN_POLL_INTERVAL, pollInterval || DEFAULT_POLL_INTERVAL);
		const deadline = Date.now() + maxWaitSeconds * 1000;
		let lastSnapshot: IDataObject = {};

		while (true) {
			if (Date.now() > deadline) {
				throw new AliBailianTaskError(
					`Task ${taskId} did not finish within ${maxWaitSeconds} seconds`,
					'TIMEOUT',
					lastSnapshot,
				);
			}

			try {
				const response = await this.http.get<IDataObject>(`${TASK_ENDPOINT_BASE}/${taskId}`);
				const data = (response.data ?? {}) as IDataObject;
				lastSnapshot = data;
				const status = this.extractTaskStatus(data);

				if (
					!status ||
					status === 'PENDING' ||
					status === 'RUNNING' ||
					status === 'STARTED' ||
					status === 'QUEUED'
				) {
					await sleep(interval);
					continue;
				}

				if (status === 'SUCCEEDED') {
					return data;
				}

				const message =
					this.extractErrorMessage(data) ?? `Task ${taskId} failed with status ${status}`;
				throw new AliBailianTaskError(message, status, data);
			} catch (error) {
				if (error instanceof AliBailianTaskError) {
					throw error;
				}

				throw this.wrapAxiosError(error);
			}
		}
	}

	private extractTaskId(data: IDataObject): string | undefined {
		const output = data.output as IDataObject | undefined;
		if (typeof output?.task_id === 'string') {
			return output.task_id;
		}
		if (typeof data.task_id === 'string') {
			return data.task_id;
		}
		return undefined;
	}

	private extractTaskStatus(data: IDataObject): string | undefined {
		const output = data.output as IDataObject | undefined;
		if (typeof output?.task_status === 'string') {
			return output.task_status;
		}
		if (typeof data.task_status === 'string') {
			return data.task_status;
		}
		return undefined;
	}

	private extractErrorMessage(data: IDataObject): string | undefined {
		const output = data.output as IDataObject | undefined;
		const candidates = [output?.message, output?.error_msg, data.message, data.error];

		for (const candidate of candidates) {
			if (typeof candidate === 'string' && candidate.trim() !== '') {
				return candidate;
			}
		}

		return undefined;
	}

	private wrapAxiosError(error: unknown): Error {
		if (isAxiosError(error)) {
			const status = error.response?.status;
			const payload = error.response?.data;
			const data = isPlainObject(payload) ? (payload as IDataObject) : undefined;
			const message = error.message || `Request failed${status ? ` with status ${status}` : ''}`;
			return new AliBailianApiError(message, status, data);
		}

		if (error instanceof Error) {
			return error;
		}

		return new Error('Unknown error');
	}
}
