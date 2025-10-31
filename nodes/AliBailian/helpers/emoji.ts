import type { IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import type { AliBailianClient } from './client';
import {
	DEFAULT_EMOJI_DETECT_MODEL,
	DEFAULT_EMOJI_DETECT_RATIO,
	DEFAULT_EMOJI_VIDEO_MODEL,
} from './constants';
import { EMOJI_DETECT_ENDPOINT } from './endpoints';
import type { RequestEnvelope, SubmitOptions } from './types';
import { ensureNumber, getParameter, isPlainObject, pruneEmpty } from './utils';

interface EmojiAdvancedOptions extends IDataObject {
	faceBBoxOverride?: string | IDataObject | IDataObject[] | number[];
	extBBoxOverride?: string | IDataObject | IDataObject[] | number[];
	includeDetectionDebug?: boolean;
}

export interface EmojiVideoPreparation {
	payload: RequestEnvelope;
	payloadForLog: IDataObject;
	detectionRequest: IDataObject;
	detectionResponse: IDataObject;
	faceBBox: number[];
	extBBox: number[];
	includeDetectionDebug: boolean;
}

const DETECTION_SUBMIT_OPTION: SubmitOptions = {
	waitForTask: false,
	pollInterval: 1000,
	maxWaitSeconds: 60,
};

export class EmojiDetectionError extends Error {
	constructor(
		message: string,
		readonly detectionRequest: IDataObject,
		readonly detectionResponse: IDataObject,
	) {
		super(message);
		this.name = 'EmojiDetectionError';
	}
}

export async function prepareEmojiVideoRequest(
	context: IExecuteFunctions,
	client: AliBailianClient,
	itemIndex: number,
): Promise<EmojiVideoPreparation> {
	const rawImageUrl = getParameter<string>(context, itemIndex, 'emojiImageUrl', {
		defaultValue: '',
	});
	const imageUrl = typeof rawImageUrl === 'string' ? rawImageUrl.trim() : '';
	if (!imageUrl) {
		throw new NodeOperationError(
			context.getNode(),
			'请提供用于生成表情包视频的人像图片 URL。',
			{ itemIndex },
		);
	}

	const rawDrivenId = getParameter<string>(context, itemIndex, 'emojiDrivenId', {
		defaultValue: '',
	});
	const drivenId = typeof rawDrivenId === 'string' ? rawDrivenId.trim() : '';
	if (!drivenId) {
		throw new NodeOperationError(
			context.getNode(),
			'请填写表情包模板 ID(driven_id),可在官方文档的模板列表中查阅。',
			{ itemIndex },
		);
	}

	const detectionRatio = getParameter<string>(context, itemIndex, 'emojiDetectionRatio', {
		defaultValue: DEFAULT_EMOJI_DETECT_RATIO,
	});

	const detectionPayload = pruneEmpty<RequestEnvelope>({
		model: DEFAULT_EMOJI_DETECT_MODEL,
		input: {
			image_url: imageUrl,
		},
		parameters: detectionRatio ? { ratio: detectionRatio } : undefined,
	}) as RequestEnvelope;

	let detectionResponseRaw: IDataObject;
	try {
		detectionResponseRaw = (await client.submit(
			EMOJI_DETECT_ENDPOINT,
			detectionPayload,
			DETECTION_SUBMIT_OPTION,
		)) as IDataObject;
	} catch (error) {
		if (error instanceof NodeOperationError) {
			throw error;
		}

		const description =
			error && typeof error === 'object'
				? JSON.stringify(error, Object.getOwnPropertyNames(error), 2)
				: String(error);

		const message =
			error instanceof Error
				? error
				: new Error('Emoji 图像检测 API 调用失败,请检查凭据与输入参数。');

		throw new NodeOperationError(context.getNode(), message, {
			itemIndex,
			description,
		});
	}

	const detectionOutput = (detectionResponseRaw.output ?? {}) as IDataObject;

	let faceBBox =
		normalizeBoundingBox(detectionOutput.bbox_face) ??
		normalizeBoundingBox(detectionOutput.face_bbox) ??
		normalizeBoundingBox(detectionOutput.faceBox);

	if (!faceBBox) {
		throw new EmojiDetectionError(
			'Emoji 图像检测未返回人脸区域(bbox_face/face_bbox),无法继续生成。',
			cloneData(detectionPayload as IDataObject),
			cloneData(detectionResponseRaw),
		);
	}

	let extBBox =
		normalizeBoundingBox(detectionOutput.ext_bbox_face) ??
		normalizeBoundingBox(detectionOutput.ext_bbox) ??
		normalizeBoundingBox(detectionOutput.extBBox);

	if (!extBBox) {
		throw new EmojiDetectionError(
			'Emoji 图像检测未返回扩展表情区域(ext_bbox_face),无法继续生成。',
			cloneData(detectionPayload as IDataObject),
			cloneData(detectionResponseRaw),
		);
	}

	const advanced = getParameter<EmojiAdvancedOptions>(context, itemIndex, 'emojiAdvancedOptions', {
		defaultValue: {},
	});

	const faceOverride = parseOverride(context, itemIndex, advanced.faceBBoxOverride, 'faceBBoxOverride');
	if (faceOverride) {
		faceBBox = faceOverride;
	}

	const extOverride = parseOverride(context, itemIndex, advanced.extBBoxOverride, 'extBBoxOverride');
	if (extOverride) {
		extBBox = extOverride;
	}

	const payload = pruneEmpty<RequestEnvelope>({
		model: DEFAULT_EMOJI_VIDEO_MODEL,
		input: {
			image_url: imageUrl,
			driven_id: drivenId,
			face_bbox: faceBBox,
			ext_bbox: extBBox,
		},
	}) as RequestEnvelope;

	return {
		payload,
		payloadForLog: cloneData(payload as IDataObject),
		detectionRequest: cloneData(detectionPayload as IDataObject),
		detectionResponse: cloneData(detectionResponseRaw),
		faceBBox,
		extBBox,
		includeDetectionDebug: advanced.includeDetectionDebug === true,
	};
}

function parseOverride(
	context: IExecuteFunctions,
	itemIndex: number,
	value: unknown,
	fieldName: string,
): number[] | undefined {
	if (value === undefined || value === null) {
		return undefined;
	}

	let resolved = value;

	if (typeof value === 'string') {
		const trimmed = value.trim();
		if (trimmed === '') {
			return undefined;
		}
		try {
			resolved = JSON.parse(trimmed);
		} catch (error) {
			throw new NodeOperationError(
				context.getNode(),
				`字段 ${fieldName} 不是合法的 JSON：${(error as Error).message}`,
				{ itemIndex },
			);
		}
	}

	const normalized = normalizeBoundingBox(resolved);
	if (!normalized) {
		throw new NodeOperationError(context.getNode(), `字段 ${fieldName} 必须是长度为 4 的数组或包含 left_top/right_bottom 的对象。`, {
			itemIndex,
		});
	}
	return normalized;
}

function normalizeBoundingBox(source: unknown): number[] | undefined {
	if (source === undefined || source === null) {
		return undefined;
	}

	const arrayBox = toBoxArray(source);
	if (arrayBox) {
		return arrayBox;
	}

	if (!isPlainObject(source)) {
		return undefined;
	}

	const boxObject = source as IDataObject;
	const leftTop = toPair(boxObject.left_top ?? boxObject.leftTop);
	const rightBottom = toPair(boxObject.right_bottom ?? boxObject.rightBottom);

	if (!leftTop || !rightBottom) {
		return undefined;
	}

	return [leftTop[0], leftTop[1], rightBottom[0], rightBottom[1]];
}

function toBoxArray(value: unknown): number[] | undefined {
	if (!Array.isArray(value) || value.length !== 4) {
		return undefined;
	}

	const numbers = value.map((entry) => ensureNumber(entry));
	if (numbers.some((entry) => entry === undefined)) {
		return undefined;
	}

	return numbers as number[];
}

function toPair(value: unknown): [number, number] | undefined {
	if (!Array.isArray(value) || value.length !== 2) {
		return undefined;
	}

	const numbers = value.map((entry) => ensureNumber(entry));
	if (numbers.some((entry) => entry === undefined)) {
		return undefined;
	}

	return numbers as [number, number];
}

function cloneData<T>(value: T): T {
	try {
		return JSON.parse(JSON.stringify(value)) as T;
	} catch {
		return value;
	}
}
