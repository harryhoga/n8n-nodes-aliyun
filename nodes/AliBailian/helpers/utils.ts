import type { IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

interface GetParameterOptions<T> {
	defaultValue?: T;
	fallback?: string[];
}

export function getParameter<T>(
	context: IExecuteFunctions,
	itemIndex: number,
	parameterName: string,
	options?: GetParameterOptions<T>,
): T {
	const { defaultValue, fallback = [] } = options ?? {};
	const hasDefault = options
		? Object.prototype.hasOwnProperty.call(options, 'defaultValue')
		: false;

	try {
		if (hasDefault) {
			return context.getNodeParameter(parameterName, itemIndex, defaultValue as T) as T;
		}

		return context.getNodeParameter(parameterName, itemIndex) as T;
	} catch (error) {
		const node = context.getNode();
		const parameters = (node?.parameters ?? {}) as IDataObject;

		for (const candidate of [parameterName, ...fallback]) {
			const value = getNestedValue(parameters, candidate);
			if (value !== undefined) {
				return value as T;
			}
		}

		if (hasDefault) {
			return defaultValue as T;
		}

		const attempted = [parameterName, ...fallback];
		const rootCause = error instanceof Error ? error.message : String(error);
		const message = `Parameter "${parameterName}" could not be resolved. Tried paths: ${attempted.join(', ')}. Original error: ${rootCause}`;

		throw new NodeOperationError(context.getNode(), message, { itemIndex });
	}
}

export function parseJsonParameter(
	context: IExecuteFunctions,
	parameterName: string,
	itemIndex: number,
): IDataObject {
	const rawValue = getParameter<IDataObject | string>(context, itemIndex, parameterName, {
		defaultValue: {},
	});

	if (typeof rawValue === 'string') {
		if (rawValue.trim() === '') {
			return {};
		}

		try {
			const parsed = JSON.parse(rawValue);
			if (!isPlainObject(parsed)) {
				throw new Error('parsed value is not an object');
			}
			return parsed;
		} catch (error) {
			throw new NodeOperationError(
				context.getNode(),
				`Invalid JSON in parameter "${parameterName}": ${(error as Error).message}`,
				{ itemIndex },
			);
		}
	}

	if (!isPlainObject(rawValue)) {
		throw new NodeOperationError(
			context.getNode(),
			`Parameter "${parameterName}" must be an object`,
			{ itemIndex },
		);
	}

	return { ...(rawValue as IDataObject) };
}

export function pruneEmpty<T extends IDataObject>(value: T | undefined): T | undefined {
	if (!value) {
		return value;
	}

	const pruned: IDataObject = {};
	for (const [key, entry] of Object.entries(value)) {
		if (entry === undefined || entry === null) {
			continue;
		}

		if (isPlainObject(entry)) {
			const nested = pruneEmpty(entry as IDataObject);
			if (nested && Object.keys(nested).length > 0) {
				pruned[key] = nested;
			}
			continue;
		}

		if (Array.isArray(entry)) {
			const filtered = entry.filter((item) => item !== undefined && item !== null && item !== '');
			if (filtered.length > 0) {
				pruned[key] = filtered;
			}
			continue;
		}

		if (entry !== '') {
			pruned[key] = entry;
		}
	}

	return pruned as T;
}

export function toStringArray(value: string | string[] | undefined): string[] | undefined {
	if (value === undefined) {
		return undefined;
	}

	if (Array.isArray(value)) {
		return value
			.filter((entry) => typeof entry === 'string' && entry.trim() !== '')
			.map((entry) => entry.trim());
	}

	if (typeof value === 'string') {
		const trimmed = value.trim();
		if (trimmed === '') {
			return undefined;
		}
		return trimmed
			.split(/\r?\n|,/)
			.map((entry) => entry.trim())
			.filter((entry) => entry !== '');
	}

	return undefined;
}

export function isPlainObject(value: unknown): value is IDataObject {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function ensureNumber(value: unknown): number | undefined {
	if (value === undefined || value === null || value === '') {
		return undefined;
	}

	if (typeof value === 'number') {
		return value;
	}

	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : undefined;
}

function getNestedValue(source: IDataObject | undefined, path: string): unknown {
	if (!source) {
		return undefined;
	}

	const normalizedPath = path.replace(/\[(\d+)\]/g, '.$1');
	const segments = normalizedPath.split('.');

	let current: unknown = source;

	for (const rawSegment of segments) {
		const segment = rawSegment.trim();

		if (!segment) {
			continue;
		}

		if (current === undefined || current === null) {
			return undefined;
		}

		if (Array.isArray(current)) {
			const index = Number(segment);
			if (Number.isNaN(index)) {
				return undefined;
			}
			current = current[index];
			continue;
		}

		if (typeof current !== 'object') {
			return undefined;
		}

		current = (current as IDataObject)[segment];
	}

	return current;
}
