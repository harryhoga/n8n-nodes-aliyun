import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	ILoadOptionsFunctions,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { aliBailianProperties } from './descriptions';
import { AliBailianClient, AliBailianApiError, AliBailianTaskError } from './helpers/client';
import {
	AUDIO_ENDPOINTS,
	IMAGE_ENDPOINTS,
	VIDEO_ENDPOINTS,
	VISION_ENDPOINTS,
	TASK_ENDPOINT_BASE,
	EMOJI_DETECT_ENDPOINT,
} from './helpers/endpoints';
import {
	buildAudioPayload,
	buildImagePayload,
	buildVideoPayload,
	buildVisionPayload,
} from './helpers/payload';
import { prepareEmojiVideoRequest, EmojiDetectionError } from './helpers/emoji';
import { getParameter } from './helpers/utils';
import {
	TEXT_TO_VIDEO_SIZE_OPTIONS,
	FIRST_FRAME_RESOLUTION_OPTIONS,
	FIRST_FRAME_DURATION_OPTIONS,
	TEXT_TO_IMAGE_MODEL_SIZE_OPTIONS,
	TEXT_TO_IMAGE_SIZE_SUGGESTIONS,
	AUDIO_MODEL_VOICE_OPTIONS,
	AUDIO_MODEL_LANGUAGE_OPTIONS,
} from './helpers/constants';
import type {
	SubmitOptions,
	AliBailianAudioOperation,
	AliBailianImageOperation,
	AliBailianVideoOperation,
	AliBailianVisionOperation,
	RequestEnvelope,
} from './helpers/types';

/**
 * 请求元信息结构体,用于错误处理和日志
 * Request metadata structure used for error handling and logging.
 */
interface RequestMeta {
	method: string;
	url: string;
	itemIndex: number;
}

/**
 * AliBailian 节点主类
 * Provides access to Aliyun Bailian image/video generation, editing, and task APIs.
 */
export class AliBailian implements INodeType {
	/**
	 * 节点描述信息,定义 UI 属性、参数、凭据等
	 * Node description defining UI properties, parameters, and credentials.
	 */
	description: INodeTypeDescription = {
		displayName: 'Aliyun Bailian | 阿里云百炼',
		name: 'aliBailian',
		icon: 'file:alibailian.svg',
		group: ['transform'],
		subtitle:
			'={{$parameter["resource"] + ": " + ($parameter["operation"] || $parameter["taskOperation"])}}',
		version: 1,
		description: 'Access Alibaba Cloud Aliyun Bailian video generation, editing, and task APIs.',
		defaults: {
			name: 'Aliyun Bailian | 阿里云百炼',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'aliBailianApi',
				required: true,
			},
		],
		properties: aliBailianProperties,
	};

	methods = {
		loadOptions: {
			async getTextToVideoSizes(this: ILoadOptionsFunctions) {
				const model = (this.getCurrentNodeParameter('textModel') as string) ?? '';
				const options = TEXT_TO_VIDEO_SIZE_OPTIONS[model];

				if (!options) {
					const unique = new Map<string, string>();
					for (const modelOptions of Object.values(TEXT_TO_VIDEO_SIZE_OPTIONS)) {
						for (const option of modelOptions) {
							if (!unique.has(option.value)) {
								unique.set(option.value, option.name);
							}
						}
					}
					return Array.from(unique.entries()).map(([value, name]) => ({
						name: `${name} (${value})`,
						value,
					}));
				}

				return options.map((option) => ({ name: option.name, value: option.value }));
			},
			async getReferenceToVideoSizes(this: ILoadOptionsFunctions) {
				const model = (this.getCurrentNodeParameter('referenceModel') as string) ?? '';
				const options = TEXT_TO_VIDEO_SIZE_OPTIONS[model];

				if (!options) {
					const unique = new Map<string, string>();
					for (const modelOptions of Object.values(TEXT_TO_VIDEO_SIZE_OPTIONS)) {
						for (const option of modelOptions) {
							if (!unique.has(option.value)) {
								unique.set(option.value, option.name);
							}
						}
					}
					return Array.from(unique.entries()).map(([value, name]) => ({
						name: `${name} (${value})`,
						value,
					}));
				}

				return options.map((option) => ({ name: option.name, value: option.value }));
			},
			async getFirstFrameResolutions(this: ILoadOptionsFunctions) {
				const model = (this.getCurrentNodeParameter('firstFrameModel') as string) ?? '';
				const options = FIRST_FRAME_RESOLUTION_OPTIONS[model];

				if (!options) {
					const unique = new Map<string, string>();
					for (const modelOptions of Object.values(FIRST_FRAME_RESOLUTION_OPTIONS)) {
						for (const option of modelOptions) {
							if (!unique.has(option.value)) {
								unique.set(option.value, option.name);
							}
						}
					}

					return Array.from(unique.entries()).map(([value, name]) => ({ name, value }));
				}

				return options.map((option) => ({ name: option.name, value: option.value }));
			},
			async getFirstFrameDurations(this: ILoadOptionsFunctions) {
				const model = (this.getCurrentNodeParameter('firstFrameModel') as string) ?? '';
				const options = FIRST_FRAME_DURATION_OPTIONS[model];

				if (!options) {
					const unique = new Map<number, string>();
					for (const modelOptions of Object.values(FIRST_FRAME_DURATION_OPTIONS)) {
						for (const option of modelOptions) {
							if (!unique.has(option.value)) {
								unique.set(option.value, option.name);
							}
						}
					}

					return Array.from(unique.entries()).map(([value, name]) => ({ name, value }));
				}

				return options.map((option) => ({ name: option.name, value: option.value }));
			},
			async getTextToImageSizes(this: ILoadOptionsFunctions) {
				const model = (this.getCurrentNodeParameter('imageModel') as string) ?? '';
				const options = TEXT_TO_IMAGE_MODEL_SIZE_OPTIONS[model];

				if (options && options.length > 0) {
					return options.map((option) => ({ name: option.name, value: option.value }));
				}

				return TEXT_TO_IMAGE_SIZE_SUGGESTIONS.map((option) => ({
					name: option.name,
					value: option.value,
				}));
			},
			async getTtsVoices(this: ILoadOptionsFunctions) {
				const model = (this.getCurrentNodeParameter('audioModel') as string) ?? '';
				const options = AUDIO_MODEL_VOICE_OPTIONS[model];

				if (options && options.length > 0) {
					return options.map((option) => ({
						name: option.name,
						value: option.value,
						description: option.description,
					}));
				}

				const unique: { [value: string]: { name: string; value: string; description?: string } } =
					{};

				for (const modelOptions of Object.values(AUDIO_MODEL_VOICE_OPTIONS)) {
					for (const option of modelOptions) {
						if (!unique[option.value]) {
							unique[option.value] = option;
						}
					}
				}

				return Object.values(unique).map((option) => ({
					name: option.name,
					value: option.value,
					description: option.description,
				}));
			},
			async getTtsLanguages(this: ILoadOptionsFunctions) {
				const model = (this.getCurrentNodeParameter('audioModel') as string) ?? '';
				const options = AUDIO_MODEL_LANGUAGE_OPTIONS[model];

				if (options && options.length > 0) {
					return options.map((option) => ({
						name: option.name,
						value: option.value,
						description: option.description,
					}));
				}

				const unique: { [value: string]: { name: string; value: string; description?: string } } =
					{};

				for (const modelOptions of Object.values(AUDIO_MODEL_LANGUAGE_OPTIONS)) {
					for (const option of modelOptions) {
						if (!unique[option.value]) {
							unique[option.value] = option;
						}
					}
				}

				return Object.values(unique).map((option) => ({
					name: option.name,
					value: option.value,
					description: option.description,
				}));
			},
		},
	};

	/**
	 * 节点执行主入口,处理输入数据并根据 resource 参数分派不同操作
	 * Main execution entry point that processes items and routes them by resource.
	 */
	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		// 获取凭据 (fetch credentials)
		const credentials = await this.getCredentials('aliBailianApi');
		const apiKey = credentials.apiKey as string | undefined;

		if (!apiKey) {
			throw new NodeOperationError(
				this.getNode(),
				'API key is required. Configure the Aliyun Bailian credential.',
				{
					itemIndex: 0,
				},
			);
		}

		// 初始化 API 客户端 (initialize API client)
		const client = new AliBailianClient({
			apiKey,
			baseUrl: credentials.baseUrl as string | undefined,
			timeout: credentials.timeout as number | undefined,
		});

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			const resource = this.getNodeParameter('resource', itemIndex) as string;

			try {
				if (resource === 'video') {
					// 处理视频相关操作(生成、编辑等)
					await handleVideoOperation(this, itemIndex, client, returnData);
					continue;
				}

				if (resource === 'audio') {
					// 处理语音合成操作
					await handleAudioOperation(this, itemIndex, client, returnData);
					continue;
				}

				if (resource === 'image') {
					// 处理图片生成操作
					await handleImageOperation(this, itemIndex, client, returnData);
					continue;
				}

				if (resource === 'task') {
					// 处理任务相关操作(任务 API 调用)
					await handleTaskOperation(this, itemIndex, client, returnData);
					continue;
				}

				if (resource === 'vision') {
					// 处理视觉理解操作
					await handleVisionOperation(this, itemIndex, client, returnData);
					continue;
				}

				// 不支持的资源类型 (unsupported resource)
				throw new NodeOperationError(this.getNode(), `Unsupported resource: ${resource}`, {
					itemIndex,
				});
			} catch (error) {
				// 出错时继续执行,将错误对象加入输出
				throw wrapNodeError(this, error, { method: 'unknown', url: 'unknown', itemIndex });
			}
		}

		return [returnData];
	}
}

/**
 * 处理图片生成相关操作(文生图等)
 * Handles image-centric operations such as text-to-image generation.
 * @param context 节点执行上下文 (execution context)
 * @param itemIndex 当前数据项索引 (current item index)
 * @param client Aliyun Bailian API 客户端实例 (API client)
 * @param returnData 累积的输出数组 (accumulated output)
 */
async function handleAudioOperation(
	context: IExecuteFunctions,
	itemIndex: number,
	client: AliBailianClient,
	returnData: INodeExecutionData[],
): Promise<void> {
	const operation = getParameter<AliBailianAudioOperation>(context, itemIndex, 'operation');
	const endpoint = AUDIO_ENDPOINTS[operation];

	if (!endpoint) {
		throw new NodeOperationError(
			context.getNode(),
			`Operation ${operation} is not mapped to an endpoint.`,
			{
				itemIndex,
			},
		);
	}

	const endpointConfig = { ...endpoint };

	if (operation === 'recordedTranscription') {
		const overridePath = getParameter<string>(context, itemIndex, 'recognitionEndpointOverride', {
			defaultValue: '',
		});
		if (overridePath && overridePath.trim() !== '') {
			endpointConfig.path = overridePath.trim();
		}
	}

	const payload = buildAudioPayload(context, operation, itemIndex);
	const payloadForLog = cloneData(payload);

	const inputForLog = (payloadForLog.input ?? {}) as IDataObject;
	if (typeof inputForLog.audio === 'string') {
		inputForLog.audio = '[base64-audio-data]';
	}

	const continueOnFail = context.continueOnFail();

	const shouldWait = endpointConfig.expectsTask
		? operation === 'recordedTranscription'
			? getParameter<boolean>(context, itemIndex, 'recognitionWaitForTask', {
					defaultValue: true,
				})
			: false
		: false;
	const pollInterval =
		operation === 'recordedTranscription'
			? getParameter<number>(context, itemIndex, 'recognitionPollInterval', {
					defaultValue: 2000,
				})
			: 2000;
	const maxWaitSeconds =
		operation === 'recordedTranscription'
			? getParameter<number>(context, itemIndex, 'recognitionMaxWaitSeconds', {
					defaultValue: 600,
				})
			: 600;

	const submitOptions: SubmitOptions = {
		waitForTask: shouldWait,
		pollInterval,
		maxWaitSeconds,
	};

	const requestMeta: RequestMeta = {
		method: endpointConfig.method,
		url: client.getResolvedUrl(endpointConfig.path),
		itemIndex,
	};

	try {
		const response = await client.submit(endpointConfig, payload, submitOptions);
		const data = cloneData(response as IDataObject);
		(data as IDataObject).request = payloadForLog;

		const executionItem: INodeExecutionData = { json: data };

		if (operation === 'recordedTranscription') {
			const inputItems = context.getInputData();
			const originalBinary = inputItems[itemIndex]?.binary;
			if (originalBinary) {
				executionItem.binary = originalBinary;
			}
		}

		returnData.push(executionItem);
	} catch (error) {
		if (continueOnFail) {
			returnData.push({ json: buildErrorObject(error, payloadForLog, requestMeta) });
			return;
		}

		throw wrapNodeError(context, error, requestMeta, payloadForLog);
	}
}

async function handleImageOperation(
	context: IExecuteFunctions,
	itemIndex: number,
	client: AliBailianClient,
	returnData: INodeExecutionData[],
): Promise<void> {
	const operation = getParameter<AliBailianImageOperation>(context, itemIndex, 'operation');
	const endpoint = IMAGE_ENDPOINTS[operation];

	if (!endpoint) {
		throw new NodeOperationError(
			context.getNode(),
			`Operation ${operation} is not mapped to an endpoint.`,
			{
				itemIndex,
			},
		);
	}

	const endpointConfig = { ...endpoint };
	if (operation === 'textToImage') {
		const model = getParameter<string>(context, itemIndex, 'imageModel', { defaultValue: '' });
		if (model === 'z-image-turbo') {
			endpointConfig.path = '/services/aigc/multimodal-generation/generation';
			endpointConfig.expectsTask = false;
			endpointConfig.requiresAsyncHeader = false;
		} else if (model === 'wan2.6-t2i') {
			endpointConfig.path = '/services/aigc/multimodal-generation/generation';
			endpointConfig.expectsTask = false;
			endpointConfig.requiresAsyncHeader = false;
		}
	}

	const payload = buildImagePayload(context, operation, itemIndex);
	const payloadForLog = cloneData(payload);

	const waitForTask = getParameter<boolean>(context, itemIndex, 'waitForTask', {
		defaultValue: true,
		fallback: ['taskWaitForCompletion'],
	});
	const pollInterval = getParameter<number>(context, itemIndex, 'pollInterval', {
		defaultValue: 2000,
		fallback: ['taskPollInterval'],
	});
	const maxWaitSeconds = getParameter<number>(context, itemIndex, 'maxWaitSeconds', {
		defaultValue: 600,
		fallback: ['taskMaxWaitSeconds'],
	});
	const continueOnFail = context.continueOnFail();

	const submitOptions: SubmitOptions = {
		waitForTask,
		pollInterval,
		maxWaitSeconds,
	};

	const requestMeta: RequestMeta = {
		method: endpointConfig.method,
		url: client.getResolvedUrl(endpointConfig.path),
		itemIndex,
	};

	try {
		const response = await client.submit(endpointConfig, payload, submitOptions);
		const data = cloneData(response as IDataObject);
		(data as IDataObject).request = payloadForLog;
		returnData.push({ json: data });
	} catch (error) {
		if (continueOnFail) {
			returnData.push({ json: buildErrorObject(error, payloadForLog, requestMeta) });
			return;
		}

		throw wrapNodeError(context, error, requestMeta, payloadForLog);
	}
}

async function handleVisionOperation(
	context: IExecuteFunctions,
	itemIndex: number,
	client: AliBailianClient,
	returnData: INodeExecutionData[],
): Promise<void> {
	const operation = getParameter<AliBailianVisionOperation>(context, itemIndex, 'operation');
	const endpoint = VISION_ENDPOINTS[operation];

	if (!endpoint) {
		throw new NodeOperationError(
			context.getNode(),
			`Operation ${operation} is not mapped to an endpoint.`,
			{
				itemIndex,
			},
		);
	}

	const endpointConfig = { ...endpoint };
	const payload = buildVisionPayload(context, operation, itemIndex);
	const payloadForLog = cloneData(payload);
	const continueOnFail = context.continueOnFail();

	const submitOptions: SubmitOptions = {
		waitForTask: false,
		pollInterval: 2000,
		maxWaitSeconds: 600,
	};

	const requestMeta: RequestMeta = {
		method: endpointConfig.method,
		url: client.getResolvedUrl(endpointConfig.path),
		itemIndex,
	};

	try {
		const response = await client.submit(endpointConfig, payload, submitOptions);
		const data = cloneData(response as IDataObject);
		(data as IDataObject).request = payloadForLog;
		returnData.push({ json: data });
	} catch (error) {
		if (continueOnFail) {
			returnData.push({ json: buildErrorObject(error, payloadForLog, requestMeta) });
			return;
		}

		throw wrapNodeError(context, error, requestMeta, payloadForLog);
	}
}

/**
 * 处理视频相关操作(生成、编辑等)
 * Handles video-centric operations such as generation and editing.
 * @param context 节点执行上下文 (execution context)
 * @param itemIndex 当前数据项索引 (current item index)
 * @param client Aliyun Bailian API 客户端实例 (API client)
 * @param returnData 累积的输出数组 (accumulated output)
 */
async function handleVideoOperation(
	context: IExecuteFunctions,
	itemIndex: number,
	client: AliBailianClient,
	returnData: INodeExecutionData[],
): Promise<void> {
	const operation = getParameter<AliBailianVideoOperation>(context, itemIndex, 'operation', {
		fallback: ['taskOperation'],
	});
	const endpoint = VIDEO_ENDPOINTS[operation];
	const continueOnFail = context.continueOnFail();

	if (!endpoint) {
		throw new NodeOperationError(
			context.getNode(),
			`Operation ${operation} is not mapped to an endpoint.`,
			{
				itemIndex,
			},
		);
	}

	// 构建请求 payload
	let payload: RequestEnvelope;
	let payloadForLog: IDataObject;
	let detectionSummary: IDataObject | undefined;

	if (operation === 'emojiVideo') {
		try {
			const emojiPreparation = await prepareEmojiVideoRequest(context, client, itemIndex);
			payload = emojiPreparation.payload;
			payloadForLog = cloneData(emojiPreparation.payloadForLog);
			detectionSummary = {
				face_bbox: emojiPreparation.faceBBox,
				ext_bbox: emojiPreparation.extBBox,
			};

			if (emojiPreparation.includeDetectionDebug) {
				detectionSummary.request = emojiPreparation.detectionRequest;
				detectionSummary.response = emojiPreparation.detectionResponse;
			}
		} catch (error) {
			const detectionMeta: RequestMeta = {
				method: EMOJI_DETECT_ENDPOINT.method,
				url: client.getResolvedUrl(EMOJI_DETECT_ENDPOINT.path),
				itemIndex,
			};
			const detectionPayload: IDataObject = {
				stage: 'emojiDetection',
			};

			if (error instanceof EmojiDetectionError) {
				detectionPayload.request = cloneData(error.detectionRequest);
				detectionPayload.response = cloneData(error.detectionResponse);
				returnData.push({ json: buildErrorObject(error, detectionPayload, detectionMeta) });
				return;
			}

			if (continueOnFail) {
				returnData.push({ json: buildErrorObject(error, detectionPayload, detectionMeta) });
				return;
			}

			throw wrapNodeError(context, error, detectionMeta, detectionPayload);
		}
	} else {
		payload = buildVideoPayload(context, operation, itemIndex);
		payloadForLog = cloneData(payload as unknown as IDataObject);
	}

	// 任务轮询配置参数 (task polling settings)
	const waitForTask = getParameter<boolean>(context, itemIndex, 'waitForTask', {
		defaultValue: true,
		fallback: ['taskWaitForCompletion'],
	});
	const pollInterval = getParameter<number>(context, itemIndex, 'pollInterval', {
		defaultValue: 2000,
		fallback: ['taskPollInterval'],
	});
	const maxWaitSeconds = getParameter<number>(context, itemIndex, 'maxWaitSeconds', {
		defaultValue: 600,
		fallback: ['taskMaxWaitSeconds'],
	});

	const submitOptions: SubmitOptions = {
		waitForTask,
		pollInterval,
		maxWaitSeconds,
	};

	const requestMeta: RequestMeta = {
		method: endpoint.method,
		url: client.getResolvedUrl(endpoint.path),
		itemIndex,
	};

	try {
		// 调用 API 提交请求
		const response = await client.submit(endpoint, payload, submitOptions);
		if (operation === 'emojiVideo') {
			const data = cloneData(response as IDataObject);
			(data as IDataObject).request = payloadForLog;
			if (detectionSummary) {
				(data as IDataObject).detection = detectionSummary;
			}
			returnData.push({ json: data });
		} else {
			returnData.push({ json: response });
		}
	} catch (error) {
		if (continueOnFail) {
			// 出错时继续执行,将错误对象加入输出
			returnData.push({ json: buildErrorObject(error, payloadForLog, requestMeta) });
			return;
		}

		// 出错时继续执行,将错误对象加入输出
		throw wrapNodeError(context, error, requestMeta, payloadForLog);
	}
}

/**
 * 处理任务相关操作(如查询任务结果)
 * Handles task-oriented operations such as polling task status.
 * @param context 节点执行上下文 (execution context)
 * @param itemIndex 当前数据项索引 (current item index)
 * @param client Aliyun Bailian API 客户端实例 (API client)
 * @param returnData 累积的输出数组 (accumulated output)
 */
async function handleTaskOperation(
	context: IExecuteFunctions,
	itemIndex: number,
	client: AliBailianClient,
	returnData: INodeExecutionData[],
): Promise<void> {
	const operation = getParameter<string>(context, itemIndex, 'taskOperation', {
		fallback: ['operation'],
	});

	if (operation !== 'getStatus') {
		throw new NodeOperationError(context.getNode(), `Unsupported task operation: ${operation}`, {
			itemIndex,
		});
	}

	const taskId = getParameter<string>(context, itemIndex, 'taskId');
	const waitForCompletion = getParameter<boolean>(context, itemIndex, 'taskWaitForCompletion', {
		defaultValue: true,
		fallback: ['waitForTask'],
	});
	const pollInterval = getParameter<number>(context, itemIndex, 'taskPollInterval', {
		defaultValue: 2000,
		fallback: ['pollInterval'],
	});
	const maxWaitSeconds = getParameter<number>(context, itemIndex, 'taskMaxWaitSeconds', {
		defaultValue: 600,
		fallback: ['maxWaitSeconds'],
	});
	const continueOnFail = context.continueOnFail();

	const payloadForLog = cloneData({ taskId });

	const requestMeta: RequestMeta = {
		method: 'GET',
		url: client.getResolvedUrl(`${TASK_ENDPOINT_BASE}/${taskId}`),
		itemIndex,
	};

	try {
		// 查询任务结果,可选择轮询等待
		const result = waitForCompletion
			? await client.pollTask(taskId, pollInterval, maxWaitSeconds)
			: await client.getTask(taskId);

		returnData.push({ json: result });
	} catch (error) {
		if (continueOnFail) {
			// 出错时继续执行,将错误对象加入输出
			returnData.push({ json: buildErrorObject(error, payloadForLog, requestMeta) });
			return;
		}

		// 出错时继续执行,将错误对象加入输出
		throw wrapNodeError(context, error, requestMeta, payloadForLog);
	}
}

/**
 * 构建错误对象,便于输出和日志
 * Build a normalized error object for downstream consumers and logging.
 * @param error 捕获的错误 (captured error)
 * @param payload 请求参数快照 (request payload snapshot)
 * @param request 请求元信息 (request metadata)
 * @returns 标准化的错误对象 (normalized error payload)
 */
function buildErrorObject(
	error: unknown,
	payload: IDataObject,
	request?: RequestMeta,
): IDataObject {
	const base: IDataObject = {
		success: false,
		payload,
	};

	if (request) {
		base.request = request;
	}

	if (error instanceof AliBailianTaskError) {
		return {
			...base,
			error: error.message,
			status: error.status,
			response: cloneData(error.data ?? {}),
		};
	}

	if (error instanceof AliBailianApiError) {
		const friendlyMessage = getFriendlyApiErrorMessage(error);
		return {
			...base,
			error: friendlyMessage ?? error.message,
			statusCode: error.statusCode,
			response: cloneData(error.data ?? {}),
		};
	}

	if (error instanceof Error) {
		return {
			...base,
			error: error.message,
		};
	}

	return {
		...base,
		error: typeof error === 'string' ? error : 'Unknown error',
	};
}

function getFriendlyApiErrorMessage(error: AliBailianApiError): string | undefined {
	const data = error.data ?? {};
	const code = typeof data.code === 'string' ? data.code : '';
	const message = typeof data.message === 'string' ? data.message : '';

	if (code === 'DataInspectionFailed' || message.includes('inappropriate content')) {
		return '内容安全审核未通过(DataInspectionFailed)。请确认图片/视频内容合规、URL 可直接公网访问,必要时更换素材或上传到 OSS/CDN。';
	}

	return undefined;
}

/**
 * 包装错误为 NodeOperationError,并附加详细信息
 * Wraps an error into NodeOperationError with contextual metadata.
 * @param context 节点执行上下文 (execution context)
 * @param error 原始错误 (original error)
 * @param request 请求元信息 (request metadata)
 * @param payload 请求参数快照 (request payload snapshot)
 * @returns NodeOperationError 实例
 */
function wrapNodeError(
	context: IExecuteFunctions,
	error: unknown,
	request?: RequestMeta,
	payload?: IDataObject,
): NodeOperationError {
	if (error instanceof NodeOperationError) {
		return error;
	}

	const detail = buildErrorObject(error, payload ?? {}, request);
	const summary: IDataObject = {
		error: detail.error,
		status: detail.status,
		statusCode: detail.statusCode,
		request: detail.request,
		response: detail.response,
	};

	const description = JSON.stringify(summary, null, 2);
	const baseError = error instanceof Error ? error : new Error(detail.error as string);

	return new NodeOperationError(context.getNode(), baseError, {
		itemIndex: request?.itemIndex,
		description,
	});
}

/**
 * 深拷贝数据,避免引用污染
 * Deep clone helper to avoid mutating shared references.
 * @param value 任意数据 (any value)
 * @returns 拷贝后的数据 (cloned value)
 */
function cloneData<T>(value: T): T {
	try {
		return JSON.parse(JSON.stringify(value)) as T;
	} catch {
		return value;
	}
}
