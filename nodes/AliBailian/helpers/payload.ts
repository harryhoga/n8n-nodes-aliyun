import { randomInt } from 'node:crypto';
import type { IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import type {
	RequestEnvelope,
	AliBailianAudioOperation,
	AliBailianImageOperation,
	AliBailianVideoOperation,
	AliBailianVisionOperation,
} from './types';
import { ensureNumber, getParameter, parseJsonParameter, pruneEmpty, toStringArray } from './utils';
import {
	TEXT_TO_VIDEO_SIZE_DEFAULTS,
	TEXT_TO_VIDEO_SIZE_FALLBACKS,
	TEXT_TO_VIDEO_ALLOWED_SIZES,
	listAllowedSizesForModel,
	FIRST_FRAME_RESOLUTION_DEFAULTS,
	FIRST_FRAME_RESOLUTION_ALLOWED,
	listFirstFrameResolutionsForModel,
	FIRST_FRAME_DURATION_DEFAULTS,
	FIRST_FRAME_DURATION_ALLOWED,
	listFirstFrameDurationsForModel,
	TEXT_TO_IMAGE_MODEL_SIZE_OPTIONS,
	TEXT_TO_IMAGE_MODELS_WITH_STYLE,
	TEXT_TO_IMAGE_MODELS_WITH_REFERENCE,
	TEXT_TO_IMAGE_SEED_RANGE,
	IMAGE_EDIT_SEED_RANGE,
	DEFAULT_SEED_RANGE,
	MIN_NON_ZERO_SEED,
	AUDIO_MODEL_VOICE_OPTIONS,
	AUDIO_MODEL_LANGUAGE_OPTIONS,
	DEFAULT_AUDIO_LANGUAGE,
	DEFAULT_VIDEO_RETALK_MODEL,
	DEFAULT_ANIMATE_MIX_MODEL,
	DEFAULT_ANIMATE_MOVE_MODEL,
} from './constants';

const TEXT_TO_VIDEO_DURATION_PARAMS: Record<string, { parameter: string; defaultValue: number }> = {
	'wan2.6-t2v': { parameter: 'textDuration26', defaultValue: 5 },
	'wan2.5-t2v-preview': { parameter: 'textDurationPreview', defaultValue: 10 },
	'wan2.2-t2v-plus': { parameter: 'textDurationPlus', defaultValue: 5 },
	'wanx2.1-t2v-turbo': { parameter: 'textDurationTurbo', defaultValue: 5 },
	'wanx2.1-t2v-plus': { parameter: 'textDurationPro', defaultValue: 5 },
};

function parseWidthHeightFromSize(sizeRaw: string): { width: number; height: number } | undefined {
	const normalized = sizeRaw.trim();
	if (!normalized) return undefined;

	const match = /^(\d+)\s*[*xX×＊]\s*(\d+)$/.exec(normalized);
	if (!match) return undefined;

	const width = Number(match[1]);
	const height = Number(match[2]);

	if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
		return undefined;
	}

	return { width, height };
}

/**
 * 根据操作类型选择对应的视频 payload 构建器。
 * Routes the current item to the appropriate payload builder based on the video operation.
 * @param context 节点执行上下文 (execution context)
 * @param operation 视频操作类型 (video operation)
 * @param itemIndex 当前数据项索引 (current item index)
 * @returns 请求 envelope (request envelope)
 */
export function buildVideoPayload(
	context: IExecuteFunctions,
	operation: AliBailianVideoOperation,
	itemIndex: number,
): RequestEnvelope {
	switch (operation) {
		case 'textToVideo':
			return buildTextToVideoPayload(context, itemIndex);
		case 'firstFrameToVideo':
			return buildFirstFramePayload(context, itemIndex);
		case 'referenceToVideo':
			return buildReferenceToVideoPayload(context, itemIndex);
		case 'firstLastFrameToVideo':
			return buildFirstLastFramePayload(context, itemIndex);
		case 'videoEditing':
			return buildVideoEditingPayload(context, itemIndex);
		case 'videoRetalk':
			return buildVideoRetalkPayload(context, itemIndex);
		case 'videoAnimateMove':
			return buildVideoAnimateMovePayload(context, itemIndex);
		case 'videoAnimateMix':
			return buildVideoAnimateMixPayload(context, itemIndex);
		case 'emojiVideo':
			throw new Error('Emoji 视频生成的 payload 需通过 prepareEmojiVideoRequest 构建。');
		default:
			throw new Error(`Unsupported operation: ${operation}`);
	}
}

export function buildImagePayload(
	context: IExecuteFunctions,
	operation: AliBailianImageOperation,
	itemIndex: number,
): RequestEnvelope {
	switch (operation) {
		case 'textToImage':
			return buildTextToImagePayload(context, itemIndex);
		case 'imageToImage':
			return buildImageToImagePayload(context, itemIndex);
		case 'wanImage26':
			return buildWanImage26Payload(context, itemIndex);
		case 'multimodalEdit':
			return buildMultimodalImageEditPayload(context, itemIndex);
		case 'imageOutpainting':
			return buildImageOutpaintingPayload(context, itemIndex);
		default:
			throw new Error(`Unsupported operation: ${operation}`);
	}
}

export function buildAudioPayload(
	context: IExecuteFunctions,
	operation: AliBailianAudioOperation,
	itemIndex: number,
): RequestEnvelope {
	switch (operation) {
		case 'textToSpeech':
			return buildTextToSpeechPayload(context, itemIndex);
		case 'recordedTranscription':
			return buildRecordedTranscriptionPayload(context, itemIndex);
		default:
			throw new Error(`Unsupported operation: ${operation}`);
	}
}

export function buildVisionPayload(
	context: IExecuteFunctions,
	_operation: AliBailianVisionOperation,
	itemIndex: number,
): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'visionModel');
	const prompt = getParameter<string>(context, itemIndex, 'visionPrompt').trim();
	const mediaType = getParameter<string>(context, itemIndex, 'visionMediaType', {
		defaultValue: 'image',
	});

	if (!prompt) {
		throw new NodeOperationError(
			context.getNode(),
			'请提供清晰的问题描述 Provide a non-empty prompt for the visual question.',
			{ itemIndex },
		);
	}

	const content: IDataObject[] = [];
	const fps = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'visionVideoFps', {
			defaultValue: undefined,
		}),
	);

	const imagesRaw = getParameter<string | string[] | undefined>(
		context,
		itemIndex,
		'visionImageUrls',
		{
			defaultValue: undefined,
		},
	);
	const images = toStringArray(imagesRaw);
	const videoUrlRaw = getParameter<string>(context, itemIndex, 'visionVideoUrl', {
		defaultValue: '',
	});
	const videoUrl = typeof videoUrlRaw === 'string' ? videoUrlRaw.trim() : '';
	const framesRaw = getParameter<string | string[] | undefined>(
		context,
		itemIndex,
		'visionVideoFrames',
		{
			defaultValue: undefined,
		},
	);
	const frames = toStringArray(framesRaw);

	if (mediaType === 'image') {
		if (!images || images.length === 0) {
			throw new NodeOperationError(
				context.getNode(),
				'请至少提供一张图片 URL At least one image URL is required.',
				{ itemIndex },
			);
		}
		for (const url of images) {
			content.push({ image: url });
		}
	} else if (mediaType === 'videoUrl') {
		if (!videoUrl) {
			throw new NodeOperationError(
				context.getNode(),
				'请提供视频链接 Provide a non-empty video URL.',
				{ itemIndex },
			);
		}
		const videoItem: IDataObject = { video: videoUrl };
		if (fps !== undefined && fps > 0) {
			videoItem.fps = fps;
		}
		content.push(videoItem);
	} else if (mediaType === 'videoFrames') {
		if (!frames || frames.length === 0) {
			throw new NodeOperationError(
				context.getNode(),
				'请提供视频帧图片 URL 列表 Provide at least one frame image URL.',
				{ itemIndex },
			);
		}
		const videoItem: IDataObject = { video: frames };
		if (fps !== undefined && fps > 0) {
			videoItem.fps = fps;
		}
		content.push(videoItem);
	} else if (mediaType === 'mixed') {
		if (!images || images.length === 0) {
			throw new NodeOperationError(
				context.getNode(),
				'图+视频混合模式需要至少一张图片 URL Mixed mode requires at least one image URL.',
				{ itemIndex },
			);
		}
		for (const url of images) {
			content.push({ image: url });
		}

		const hasVideoUrl = videoUrl !== '';
		const hasFrames = Boolean(frames && frames.length > 0);
		if (hasVideoUrl && hasFrames) {
			throw new NodeOperationError(
				context.getNode(),
				'混合模式仅支持一种视频输入(视频链接或帧列表二选一)。',
				{ itemIndex },
			);
		}
		if (!hasVideoUrl && !hasFrames) {
			throw new NodeOperationError(
				context.getNode(),
				'图+视频混合模式需要提供视频链接或视频帧列表。',
				{ itemIndex },
			);
		}

		const videoItem: IDataObject = hasVideoUrl ? { video: videoUrl } : { video: frames };
		if (fps !== undefined && fps > 0) {
			videoItem.fps = fps;
		}
		content.push(videoItem);
	} else {
		throw new NodeOperationError(
			context.getNode(),
			`Unsupported media type: ${mediaType}`,
			{ itemIndex },
		);
	}

	content.push({ text: prompt });

	const advanced = getParameter<IDataObject>(context, itemIndex, 'visionAdvancedOptions', {
		defaultValue: {},
	});
	const systemPrompt = typeof advanced.systemPrompt === 'string' ? advanced.systemPrompt.trim() : '';

	const messages: IDataObject[] = [];
	if (systemPrompt) {
		messages.push({ role: 'system', content: [{ text: systemPrompt }] });
	}
	messages.push({ role: 'user', content });

	const parameters: IDataObject = {};
	const maxTokens = ensureNumber(advanced.maxTokens);
	if (maxTokens !== undefined && maxTokens > 0) {
		parameters.max_tokens = maxTokens;
	}
	const temperature = ensureNumber(advanced.temperature);
	if (temperature !== undefined && temperature > 0) {
		parameters.temperature = temperature;
	}
	const topP = ensureNumber(advanced.topP);
	if (topP !== undefined && topP > 0) {
		parameters.top_p = topP;
	}

	return {
		model,
		input: {
			messages,
		},
		parameters: pruneEmpty(parameters),
	};
}

function buildVideoRetalkPayload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const rawModel = getParameter<string>(context, itemIndex, 'videoRetalkModel', {
		defaultValue: DEFAULT_VIDEO_RETALK_MODEL,
	});
	const model =
		typeof rawModel === 'string' && rawModel.trim() !== ''
			? rawModel.trim()
			: DEFAULT_VIDEO_RETALK_MODEL;
	const rawVideoUrl = getParameter<string>(context, itemIndex, 'videoRetalkVideoUrl');
	const rawAudioUrl = getParameter<string>(context, itemIndex, 'videoRetalkAudioUrl');
	const rawRefImageUrl = getParameter<string>(context, itemIndex, 'videoRetalkRefImageUrl', {
		defaultValue: '',
	});
	const videoExtension = getParameter<boolean>(context, itemIndex, 'videoRetalkVideoExtension', {
		defaultValue: false,
	});

	const videoUrl = typeof rawVideoUrl === 'string' ? rawVideoUrl.trim() : '';
	if (!videoUrl) {
		throw new NodeOperationError(
			context.getNode(),
			'Provide a non-empty source video URL. 请提供用于口型替换的视频地址。',
			{ itemIndex },
		);
	}

	const audioUrl = typeof rawAudioUrl === 'string' ? rawAudioUrl.trim() : '';
	if (!audioUrl) {
		throw new NodeOperationError(
			context.getNode(),
			'Provide a non-empty audio URL. 请提供口型替换所需的音频地址。',
			{ itemIndex },
		);
	}

	const refImageUrl = typeof rawRefImageUrl === 'string' ? rawRefImageUrl.trim() : '';

	const input: IDataObject = {
		video_url: videoUrl,
		audio_url: audioUrl,
	};

	if (refImageUrl) {
		input.ref_image_url = refImageUrl;
	}

	const parameters: IDataObject = {};

	if (videoExtension !== undefined) {
		parameters.video_extension = videoExtension;
	}

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

function buildVideoAnimateMovePayload(
	context: IExecuteFunctions,
	itemIndex: number,
): RequestEnvelope {
	const rawModel = getParameter<string>(context, itemIndex, 'animateMoveModel', {
		defaultValue: DEFAULT_ANIMATE_MOVE_MODEL,
	});
	const model =
		typeof rawModel === 'string' && rawModel.trim() !== ''
			? rawModel.trim()
			: DEFAULT_ANIMATE_MOVE_MODEL;
	const rawImageUrl = getParameter<string>(context, itemIndex, 'animateMoveImageUrl');
	const rawVideoUrl = getParameter<string>(context, itemIndex, 'animateMoveVideoUrl');
	const rawMode = getParameter<string>(context, itemIndex, 'animateMoveMode', {
		defaultValue: 'wan-std',
	});
	const checkImage = getParameter<boolean>(context, itemIndex, 'animateMoveCheckImage', {
		defaultValue: true,
	});

	const imageUrl = typeof rawImageUrl === 'string' ? rawImageUrl.trim() : '';
	if (!imageUrl) {
		throw new NodeOperationError(
			context.getNode(),
			'Provide a portrait image URL that the model can animate.',
			{ itemIndex },
		);
	}

	const videoUrl = typeof rawVideoUrl === 'string' ? rawVideoUrl.trim() : '';
	if (!videoUrl) {
		throw new NodeOperationError(
			context.getNode(),
			'Provide a motion reference video URL for Animate Move.',
			{ itemIndex },
		);
	}

	const mode = typeof rawMode === 'string' ? rawMode.trim() : 'wan-std';

	const input: IDataObject = {
		image_url: imageUrl,
		video_url: videoUrl,
	};

	const parameters: IDataObject = {
		check_image: checkImage,
	};

	if (mode) {
		parameters.mode = mode;
	}

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

function buildVideoAnimateMixPayload(
	context: IExecuteFunctions,
	itemIndex: number,
): RequestEnvelope {
	const rawModel = getParameter<string>(context, itemIndex, 'animateMixModel', {
		defaultValue: DEFAULT_ANIMATE_MIX_MODEL,
	});
	const model =
		typeof rawModel === 'string' && rawModel.trim() !== ''
			? rawModel.trim()
			: DEFAULT_ANIMATE_MIX_MODEL;
	const rawVideoUrl = getParameter<string>(context, itemIndex, 'animateMixVideoUrl');
	const rawImageUrl = getParameter<string>(context, itemIndex, 'animateMixImageUrl');
	const checkImage = getParameter<boolean>(context, itemIndex, 'animateMixCheckImage', {
		defaultValue: true,
	});
	const rawMode = getParameter<string>(context, itemIndex, 'animateMixMode', {
		defaultValue: 'wan-std',
	});

	const videoUrl = typeof rawVideoUrl === 'string' ? rawVideoUrl.trim() : '';
	if (!videoUrl) {
		throw new NodeOperationError(
			context.getNode(),
			'请提供原始视频地址(公网可访问)。Provide a non-empty source video URL.',
			{ itemIndex },
		);
	}

	const imageUrl = typeof rawImageUrl === 'string' ? rawImageUrl.trim() : '';
	if (!imageUrl) {
		throw new NodeOperationError(
			context.getNode(),
			'请提供替换人像图片地址(公网可访问)。Provide a non-empty portrait image URL.',
			{ itemIndex },
		);
	}

	const mode = typeof rawMode === 'string' ? rawMode.trim() : 'wan-std';

	const input: IDataObject = {
		video_url: videoUrl,
		image_url: imageUrl,
	};

	const parameters: IDataObject = {};
	parameters.check_image = checkImage;
	if (mode) {
		parameters.mode = mode;
	}

	return {
		model,
		input,
		parameters: pruneEmpty(parameters),
	};
}

/**
/**
 * 文本生成视频 payload 构建。
 * Builds the payload for text-to-video generation.
 * @param context 节点执行上下文 (execution context)
 * @param itemIndex 当前数据项索引 (current item index)
 * @returns 请求 envelope (request envelope)
 */
function buildTextToSpeechPayload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'audioModel');
	const rawText = getParameter<string>(context, itemIndex, 'audioText');
	const text = typeof rawText === 'string' ? rawText.trim() : '';

	if (!text) {
		throw new NodeOperationError(
			context.getNode(),
			'Provide non-empty text for synthesis. 请提供需要合成的文本内容。',
			{ itemIndex },
		);
	}

	let voice = getParameter<string>(context, itemIndex, 'audioVoice', { defaultValue: '' }) ?? '';
	voice = typeof voice === 'string' ? voice.trim() : '';

	if (!voice) {
		const fallbackVoice = AUDIO_MODEL_VOICE_OPTIONS[model]?.[0]?.value;
		if (fallbackVoice) {
			voice = fallbackVoice;
		} else {
			throw new NodeOperationError(
				context.getNode(),
				'Select a supported voice for synthesis. 请选择语音音色。',
				{ itemIndex },
			);
		}
	}

	let language =
		getParameter<string>(context, itemIndex, 'audioLanguage', {
			defaultValue: DEFAULT_AUDIO_LANGUAGE,
		}) ?? DEFAULT_AUDIO_LANGUAGE;
	language = typeof language === 'string' ? language.trim() : '';

	if (!language) {
		language = DEFAULT_AUDIO_LANGUAGE;
	}

	const supportedVoices = AUDIO_MODEL_VOICE_OPTIONS[model];
	if (supportedVoices && supportedVoices.length > 0) {
		const allowed = new Set(supportedVoices.map((option) => option.value));
		if (!allowed.has(voice)) {
			const display = supportedVoices.map((option) => option.name).join(', ');
			throw new NodeOperationError(
				context.getNode(),
				`音色 ${voice} 不支持模型 ${model}。可选音色${display}.`,
				{ itemIndex },
			);
		}
	}

	const supportedLanguages = AUDIO_MODEL_LANGUAGE_OPTIONS[model];
	if (supportedLanguages && supportedLanguages.length > 0) {
		const allowed = new Set(supportedLanguages.map((option) => option.value));
		if (!allowed.has(language)) {
			const display = supportedLanguages.map((option) => option.name).join(', ');
			throw new NodeOperationError(
				context.getNode(),
				`语言 ${language} 不支持模型 ${model}。可选语言${display}.`,
				{ itemIndex },
			);
		}
	}

	const input: IDataObject = {
		text,
		voice,
		language_type: language,
	};

	return {
		model,
		input: pruneEmpty(input),
	};
}

function buildTextToVideoPayload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'textModel');
	const prompt = getParameter<string>(context, itemIndex, 'textPrompt');
	const negativePrompt = getParameter<string>(context, itemIndex, 'textNegativePrompt', {
		defaultValue: '',
	});
	const sizeFallbacks = TEXT_TO_VIDEO_SIZE_FALLBACKS[model] ?? [];
	const sizeDefault = TEXT_TO_VIDEO_SIZE_DEFAULTS[model];
	const size = getParameter<string | undefined>(context, itemIndex, 'textSize', {
		defaultValue: undefined,
		fallback: sizeFallbacks,
	});
	const sizeToUse = size ?? sizeDefault;
	const allowedSizes = TEXT_TO_VIDEO_ALLOWED_SIZES[model];

	if (!sizeToUse) {
		const allowedList = listAllowedSizesForModel(model);
		throw new NodeOperationError(
			context.getNode(),
			`模型 ${model} 需要显式设置 size(宽*高),可选值：${allowedList}`,
			{ itemIndex },
		);
	}

	if (allowedSizes && !allowedSizes.has(sizeToUse)) {
		const allowedList = listAllowedSizesForModel(model);
		throw new NodeOperationError(
			context.getNode(),
			`size=${sizeToUse} 不受模型 ${model} 支持。可选分辨率：${allowedList}`,
			{ itemIndex },
		);
	}

	// const confirmPricing = getParameter<boolean>(context, itemIndex, 'textConfirmPricing', {
	// 	defaultValue: false,
	// 	fallback: ['confirmPricing', 'pricingConfirmed'],
	// });

	// if (!confirmPricing) {
	// 	throw new NodeOperationError(
	// 		context.getNode(),
	// 		'Please confirm the billing for the selected model and resolution (cost = unit price x duration) before running Text to Video.',
	// 		{ itemIndex },
	// 	);
	// }

	const durationParam =
		TEXT_TO_VIDEO_DURATION_PARAMS[model] ?? TEXT_TO_VIDEO_DURATION_PARAMS['wan2.5-t2v-preview'];
	const duration = getParameter<number>(context, itemIndex, durationParam.parameter, {
		defaultValue: durationParam.defaultValue,
	});
	const promptExtend = getParameter<boolean>(context, itemIndex, 'textPromptExtend', {
		defaultValue: true,
		fallback: ['promptExtend'],
	});
	const watermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'textAdvancedOptions.textWatermark',
		{
			defaultValue: undefined,
			fallback: ['textWatermark'],
		},
	);

	const audioUrl = getParameter<string>(context, itemIndex, 'textAudioUrl', { defaultValue: '' });
	const audio = getParameter<boolean>(context, itemIndex, 'textAudio', { defaultValue: true });
	const supportsAudio = model === 'wan2.5-t2v-preview' || model === 'wan2.6-t2v';
	const shotTypeRaw = getParameter<string | undefined>(context, itemIndex, 'textShotType', {
		defaultValue: undefined,
	});
	const seed = getParameter<number | undefined>(
		context,
		itemIndex,
		'textAdvancedOptions.textSeed',
		{
			defaultValue: undefined,
			fallback: ['textSeed'],
		},
	);
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'textAdvancedOptions.textRandomizeSeed',
		{
			defaultValue: false,
			fallback: ['textRandomizeSeed'],
		},
	);

	const input: IDataObject = { prompt };
	if (negativePrompt) {
		input.negative_prompt = negativePrompt;
	}

	const parameters: IDataObject = {};
	parameters.prompt_extend = promptExtend;
	// 允许用户自定义 input 字段(JSON 覆盖)
	// Object.assign(input, parseJsonParameter(context, 'textInputJson', itemIndex));

	if (sizeToUse) {
		parameters.size = sizeToUse;
	}
	if (duration) {
		parameters.duration = duration;
	}
	if (watermark !== undefined) {
		parameters.watermark = watermark;
	}
	if (supportsAudio) {
		parameters.audio = audio;
	}

	if (supportsAudio && audioUrl) {
		input.audio_url = audioUrl;
	}

	if (model === 'wan2.6-t2v') {
		const shotType =
			typeof shotTypeRaw === 'string' && shotTypeRaw.trim() !== ''
				? shotTypeRaw.trim().toLowerCase()
				: 'single';
		if (!['single', 'multi'].includes(shotType)) {
			throw new NodeOperationError(
				context.getNode(),
				`shot_type=${shotTypeRaw} 不合法,仅支持 single 或 multi。`,
				{ itemIndex },
			);
		}
		parameters.shot_type = shotType;
	}

	const range = DEFAULT_SEED_RANGE;
	let seedValue = ensureNumber(seed);
	if (randomizeSeed) {
		seedValue = randomInt(range.min, range.max + 1);
	}
	if (seedValue !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seedValue));
		parameters.seed = clamped;
	}

	// 允许用户自定义 parameters 字段(JSON 覆盖)
	// Object.assign(parameters, parseJsonParameter(context, 'textParametersJson', itemIndex));

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

function buildReferenceToVideoPayload(
	context: IExecuteFunctions,
	itemIndex: number,
): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'referenceModel', {
		defaultValue: 'wan2.6-r2v',
	});
	const prompt = getParameter<string>(context, itemIndex, 'referencePrompt');
	const negativePrompt = getParameter<string>(context, itemIndex, 'referenceNegativePrompt', {
		defaultValue: '',
	});
	const urlsRaw = getParameter<string>(context, itemIndex, 'referenceVideoUrls');
	const referenceVideoUrls = toStringArray(urlsRaw);

	if (!referenceVideoUrls || referenceVideoUrls.length === 0) {
		throw new NodeOperationError(
			context.getNode(),
			'请至少提供 1 个参考视频 URL(referenceVideoUrls)。',
			{ itemIndex },
		);
	}

	if (referenceVideoUrls.length > 3) {
		throw new NodeOperationError(
			context.getNode(),
			'参考视频最多支持 3 个 URL(referenceVideoUrls)。',
			{ itemIndex },
		);
	}

	const sizeDefault = TEXT_TO_VIDEO_SIZE_DEFAULTS[model];
	const size = getParameter<string | undefined>(context, itemIndex, 'referenceSize', {
		defaultValue: undefined,
	});
	const sizeNormalized = typeof size === 'string' ? size.trim() : size;
	const sizeToUse = sizeNormalized && sizeNormalized !== '' ? sizeNormalized : sizeDefault;
	const allowedSizes = TEXT_TO_VIDEO_ALLOWED_SIZES[model];

	if (!sizeToUse) {
		const allowedList = listAllowedSizesForModel(model);
		throw new NodeOperationError(
			context.getNode(),
			`模型 ${model} 需要显式设置 size(宽*高),可选值：${allowedList}`,
			{ itemIndex },
		);
	}

	if (allowedSizes && !allowedSizes.has(sizeToUse)) {
		const allowedList = listAllowedSizesForModel(model);
		throw new NodeOperationError(
			context.getNode(),
			`size=${sizeToUse} 不受模型 ${model} 支持。可选分辨率：${allowedList}`,
			{ itemIndex },
		);
	}

	const duration = getParameter<number>(context, itemIndex, 'referenceDuration', {
		defaultValue: 5,
	});

	if (![5, 10].includes(duration)) {
		throw new NodeOperationError(
			context.getNode(),
			`duration=${duration} 不受模型 ${model} 支持,仅支持 5 或 10 秒。`,
			{ itemIndex },
		);
	}

	const audio = getParameter<boolean>(context, itemIndex, 'referenceAudio', { defaultValue: true });
	const shotTypeRaw = getParameter<string>(context, itemIndex, 'referenceShotType', {
		defaultValue: 'single',
	});
	const shotType =
		typeof shotTypeRaw === 'string' && shotTypeRaw.trim() !== ''
			? shotTypeRaw.trim().toLowerCase()
			: 'single';
	if (!['single', 'multi'].includes(shotType)) {
		throw new NodeOperationError(
			context.getNode(),
			`shot_type=${shotTypeRaw} 不合法,仅支持 single 或 multi。`,
			{ itemIndex },
		);
	}

	const watermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'referenceAdvancedOptions.referenceWatermark',
		{
			defaultValue: undefined,
			fallback: ['referenceWatermark'],
		},
	);
	const seed = getParameter<number | undefined>(
		context,
		itemIndex,
		'referenceAdvancedOptions.referenceSeed',
		{
			defaultValue: undefined,
			fallback: ['referenceSeed'],
		},
	);
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'referenceAdvancedOptions.referenceRandomizeSeed',
		{
			defaultValue: false,
			fallback: ['referenceRandomizeSeed'],
		},
	);

	const input: IDataObject = {
		prompt,
		reference_video_urls: referenceVideoUrls,
	};

	if (negativePrompt) {
		input.negative_prompt = negativePrompt;
	}

	const parameters: IDataObject = {
		size: sizeToUse,
		duration,
		audio,
		shot_type: shotType,
	};

	if (watermark !== undefined) {
		parameters.watermark = watermark;
	}

	const range = DEFAULT_SEED_RANGE;
	let seedValue = ensureNumber(seed);
	if (randomizeSeed) {
		seedValue = randomInt(range.min, range.max + 1);
	}
	if (seedValue !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seedValue));
		parameters.seed = clamped;
	}

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

function buildRecordedTranscriptionPayload(
	context: IExecuteFunctions,
	itemIndex: number,
): RequestEnvelope {
	const rawModel = getParameter<string>(context, itemIndex, 'recognitionModel', {
		defaultValue: '',
	});
	const model = typeof rawModel === 'string' ? rawModel.trim() : '';

	if (!model) {
		throw new NodeOperationError(
			context.getNode(),
			'请填写 Fun-ASR 模型 ID(recognitionModel)。Provide a valid Fun-ASR model identifier.',
			{ itemIndex },
		);
	}

	const format = 'wav';

	const urlsRaw = getParameter<string>(context, itemIndex, 'recognitionAudioUrls', {
		defaultValue: '',
	});
	const urlList = toStringArray(urlsRaw);
	if (!urlList || urlList.length === 0) {
		throw new NodeOperationError(
			context.getNode(),
			'请输入至少一个可访问的音频 URL(每行一个)。Provide at least one audio URL.',
			{ itemIndex },
		);
	}

	const normalizedFormat = format ? format.trim() : '';
	const providedTaskId = getParameter<string>(context, itemIndex, 'recognitionOptions.taskId', {
		defaultValue: '',
	});
	const taskId =
		(providedTaskId ?? '').trim() || `funasr-${Date.now()}-${itemIndex}-${randomInt(999999)}`;

	const tasks = urlList.map(
		(url) =>
			pruneEmpty<IDataObject>({
				task_id: taskId,
				audio_url: url,
				audio_format: normalizedFormat || undefined,
			}) ?? {},
	);

	const input: IDataObject = {
		file_urls: urlList,
		tasks,
	};

	const vocabularyId = getParameter<string>(context, itemIndex, 'recognitionOptions.vocabularyId', {
		defaultValue: '',
	});
	const channelIdsRaw = getParameter<string>(context, itemIndex, 'recognitionOptions.channelIds', {
		defaultValue: '',
	});
	const specialWordFilter = getParameter<string>(
		context,
		itemIndex,
		'recognitionOptions.specialWordFilter',
		{ defaultValue: '' },
	);
	const diarizationEnabled = getParameter<boolean>(
		context,
		itemIndex,
		'recognitionOptions.diarizationEnabled',
		{ defaultValue: false },
	);
	const speakerCount = getParameter<number>(context, itemIndex, 'recognitionOptions.speakerCount', {
		defaultValue: 0,
	});

	const inputOverrides = parseJsonParameter(
		context,
		'recognitionOptions.inputOverridesJson',
		itemIndex,
	);
	const parametersOverrides = parseJsonParameter(
		context,
		'recognitionOptions.parametersJson',
		itemIndex,
	);

	Object.assign(input, pruneEmpty(inputOverrides));

	const parameters: IDataObject = {};

	if (vocabularyId && vocabularyId.trim() !== '') {
		parameters.vocabulary_id = vocabularyId.trim();
	}

	const channelIdStrings = toStringArray(channelIdsRaw) ?? [];
	if (channelIdStrings.length > 0) {
		const parsedIds = channelIdStrings.map((entry) => {
			const num = Number(entry);
			if (!Number.isFinite(num)) {
				throw new NodeOperationError(
					context.getNode(),
					`音轨索引 "${entry}" 不是有效的数字。Channel IDs must be numeric.`,
					{ itemIndex },
				);
			}
			return num;
		});
		parameters.channel_id = parsedIds;
	}

	if (specialWordFilter && specialWordFilter.trim() !== '') {
		parameters.special_word_filter = specialWordFilter.trim();
	}

	if (diarizationEnabled !== undefined) {
		parameters.diarization_enabled = diarizationEnabled;
	}

	if (speakerCount && Number.isFinite(speakerCount) && speakerCount > 0) {
		parameters.speaker_count = speakerCount;
	}

	Object.assign(parameters, pruneEmpty(parametersOverrides));

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

/**
/**
 * 首帧图生视频 payload 构建。
 * Builds the payload for first-frame image-to-video generation.
 * @param context 节点执行上下文 (execution context)
 * @param itemIndex 当前数据项索引 (current item index)
 * @returns 请求 envelope (request envelope)
 */
function buildFirstFramePayload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'firstFrameModel');
	const prompt = getParameter<string>(context, itemIndex, 'firstFramePrompt', { defaultValue: '' });
	const imageUrl = getParameter<string>(context, itemIndex, 'firstFrameImageUrl');
	const negativePrompt = getParameter<string>(context, itemIndex, 'firstFrameNegativePrompt', {
		defaultValue: '',
	});
	const template = getParameter<string>(context, itemIndex, 'firstFrameTemplate', {
		defaultValue: '',
	});
	const durationDefault = FIRST_FRAME_DURATION_DEFAULTS[model];
	const durationSelection = getParameter<number | undefined>(
		context,
		itemIndex,
		'firstFrameDuration',
		{ defaultValue: undefined },
	);
	const durationToUse = durationSelection ?? durationDefault;
	const durationAllowed = FIRST_FRAME_DURATION_ALLOWED[model];

	if (durationToUse === undefined) {
		const allowedDurations = listFirstFrameDurationsForModel(model);
		throw new NodeOperationError(
			context.getNode(),
			`Model ${model} requires selecting a duration in seconds. Allowed values: ${allowedDurations}`,
			{ itemIndex },
		);
	}

	if (durationAllowed && !durationAllowed.has(durationToUse)) {
		const allowedDurations = listFirstFrameDurationsForModel(model);
		throw new NodeOperationError(
			context.getNode(),
			`duration=${durationToUse} is not supported by model ${model}. Allowed values: ${allowedDurations}`,
			{ itemIndex },
		);
	}

	const resolutionSelection = getParameter<string | undefined>(
		context,
		itemIndex,
		'firstFrameResolution',
		{ defaultValue: undefined },
	);
	const resolutionNormalized =
		typeof resolutionSelection === 'string' ? resolutionSelection.trim() : resolutionSelection;
	const resolutionDefault = FIRST_FRAME_RESOLUTION_DEFAULTS[model];
	const resolutionToUse =
		resolutionNormalized && resolutionNormalized !== '' ? resolutionNormalized : resolutionDefault;
	const resolutionAllowed = FIRST_FRAME_RESOLUTION_ALLOWED[model];

	if (resolutionToUse) {
		if (resolutionAllowed && !resolutionAllowed.has(resolutionToUse)) {
			const allowedResolutions = listFirstFrameResolutionsForModel(model);
			throw new NodeOperationError(
				context.getNode(),
				`resolution=${resolutionToUse} is not supported by model ${model}. Allowed tiers: ${allowedResolutions}`,
				{ itemIndex },
			);
		}
	} else if (resolutionAllowed && resolutionAllowed.size > 0) {
		const allowedResolutions = listFirstFrameResolutionsForModel(model);
		throw new NodeOperationError(
			context.getNode(),
			`Model ${model} requires selecting a resolution tier. Allowed tiers: ${allowedResolutions}`,
			{ itemIndex },
		);
	}

	const promptExtend = getParameter<boolean>(context, itemIndex, 'firstFramePromptExtend', {
		defaultValue: true,
	});
	const watermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'firstFrameAdvancedOptions.firstFrameWatermark',
		{ defaultValue: undefined, fallback: ['firstFrameWatermark'] },
	);
	const audio = getParameter<boolean>(context, itemIndex, 'firstFrameAudio', {
		defaultValue: true,
	});

	const audioUrl = getParameter<string>(context, itemIndex, 'firstFrameAudioUrl', {
		defaultValue: '',
	});
	const supportsAudio = model === 'wan2.5-i2v-preview' || model === 'wan2.6-i2v';
	const shotTypeRaw = getParameter<string | undefined>(context, itemIndex, 'firstFrameShotType', {
		defaultValue: undefined,
	});
	const seed = getParameter<number | undefined>(
		context,
		itemIndex,
		'firstFrameAdvancedOptions.firstFrameSeed',
		{ defaultValue: undefined, fallback: ['firstFrameSeed'] },
	);
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'firstFrameAdvancedOptions.firstFrameRandomizeSeed',
		{
			defaultValue: false,
			fallback: ['firstFrameRandomizeSeed'],
		},
	);

	const input: IDataObject = {
		img_url: imageUrl,
	};

	if (prompt) {
		input.prompt = prompt;
	}
	if (negativePrompt) {
		input.negative_prompt = negativePrompt;
	}
	if (template) {
		input.template = template;
	}

	// 允许用户自定义 input 字段(JSON 覆盖)
	Object.assign(input, parseJsonParameter(context, 'firstFrameInputJson', itemIndex));

	const parameters: IDataObject = {};
	if (durationToUse !== undefined) {
		parameters.duration = durationToUse;
	}
	if (resolutionToUse) {
		parameters.resolution = resolutionToUse;
	}
	parameters.prompt_extend = promptExtend;
	if (watermark !== undefined) {
		parameters.watermark = watermark;
	}
	if (supportsAudio) {
		parameters.audio = audio;
	}
	if (supportsAudio && audioUrl) {
		input.audio_url = audioUrl;
	}

	if (model === 'wan2.6-i2v') {
		const shotType =
			typeof shotTypeRaw === 'string' && shotTypeRaw.trim() !== ''
				? shotTypeRaw.trim().toLowerCase()
				: 'single';
		if (!['single', 'multi'].includes(shotType)) {
			throw new NodeOperationError(
				context.getNode(),
				`shot_type=${shotTypeRaw} 不合法,仅支持 single 或 multi。`,
				{ itemIndex },
			);
		}
		parameters.shot_type = shotType;
	}

	const range = DEFAULT_SEED_RANGE;
	let seedValue = ensureNumber(seed);
	if (randomizeSeed) {
		seedValue = randomInt(range.min, range.max + 1);
	}
	if (seedValue !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seedValue));
		parameters.seed = clamped;
	}

	// 允许用户自定义 parameters 字段(JSON 覆盖)
	Object.assign(parameters, parseJsonParameter(context, 'firstFrameParametersJson', itemIndex));

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

function buildTextToImagePayload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'imageModel');
	const prompt = getParameter<string>(context, itemIndex, 'imagePrompt');
	const negativePrompt = getParameter<string>(context, itemIndex, 'imageNegativePrompt', {
		defaultValue: '',
	});
	const styleRaw = getParameter<string | undefined>(context, itemIndex, 'imageStyle', {
		defaultValue: undefined,
	});
	const sizeRaw = getParameter<string | undefined>(context, itemIndex, 'imageSize', {
		defaultValue: undefined,
	});
	const countRaw = getParameter<number | undefined>(context, itemIndex, 'imageCount', {
		defaultValue: undefined,
		fallback: ['imageCountZImage'],
	});
	const promptExtendRaw = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imagePromptExtend',
		{
			defaultValue: undefined,
			fallback: ['imageAdvancedOptions.imagePromptExtend'],
		},
	);
	const watermarkRaw = getParameter<boolean | undefined>(context, itemIndex, 'imageWatermark', {
		defaultValue: undefined,
		fallback: ['imageAdvancedOptions.imageWatermark'],
	});
	const seedRaw = getParameter<number | undefined>(context, itemIndex, 'imageSeed', {
		defaultValue: undefined,
		fallback: ['imageAdvancedOptions.imageSeed'],
	});
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageRandomizeSeed',
		{
			defaultValue: true,
			fallback: ['imageAdvancedOptions.imageRandomizeSeed'],
		},
	);
	const refImageRaw = getParameter<string | undefined>(context, itemIndex, 'imageReferenceImage', {
		defaultValue: undefined,
	});
	const refStrengthRaw = getParameter<number | undefined>(
		context,
		itemIndex,
		'imageReferenceStrength',
		{
			defaultValue: undefined,
			fallback: ['imageAdvancedOptions.imageReferenceStrength'],
		},
	);
	const refModeRaw = getParameter<string | undefined>(context, itemIndex, 'imageReferenceMode', {
		defaultValue: undefined,
		fallback: ['imageAdvancedOptions.imageReferenceMode'],
	});

	const supportsStyle = TEXT_TO_IMAGE_MODELS_WITH_STYLE.includes(model);
	const supportsReference = TEXT_TO_IMAGE_MODELS_WITH_REFERENCE.includes(model);
	const modelSizeOptions = TEXT_TO_IMAGE_MODEL_SIZE_OPTIONS[model];
	const isZImage = model === 'z-image-turbo';
	const isWan26T2I = model === 'wan2.6-t2i';
	const usesMessages = isZImage || isWan26T2I;

	const input: IDataObject = usesMessages
		? {
				messages: [
					{
						role: 'user',
						content: [{ text: prompt }],
					},
				],
			}
		: { prompt };
	const negative = typeof negativePrompt === 'string' ? negativePrompt.trim() : '';

	const reference = typeof refImageRaw === 'string' ? refImageRaw.trim() : '';
	if (supportsReference && reference) {
		input.ref_image = reference;
	}

	const parameters: IDataObject = {};
	if (negative) {
		if (usesMessages) {
			parameters.negative_prompt = negative;
		} else {
			input.negative_prompt = negative;
		}
	}
	const style = typeof styleRaw === 'string' ? styleRaw.trim() : '';
	if (supportsStyle && style) {
		parameters.style = style;
	}

	const sizeCandidate = typeof sizeRaw === 'string' ? sizeRaw.trim() : '';
	const fallbackSize = modelSizeOptions?.[0]?.value;
	const size = sizeCandidate || fallbackSize;
	if (model === 'wan2.6-t2i') {
		const sizeToValidate = size ?? '';
		const parsedSize = parseWidthHeightFromSize(sizeToValidate);
		if (!parsedSize) {
			throw new NodeOperationError(
				context.getNode(),
				'wan2.6-t2i 需要设置 size,格式为 宽*高(可用 * / x / ×),例如 1280*1280。',
				{ itemIndex },
			);
		}

		const { width, height } = parsedSize;

		const ratio = width / height;
		if (ratio < 0.25 || ratio > 4) {
			throw new NodeOperationError(
				context.getNode(),
				`wan2.6-t2i 要求宽高比在 1:4~4:1 范围内,当前 size=${sizeToValidate}。`,
				{ itemIndex },
			);
		}

		const pixels = width * height;
		const minPixels = 768 * 768;
		const maxPixels = 1440 * 1440;
		if (pixels < minPixels || pixels > maxPixels) {
			throw new NodeOperationError(
				context.getNode(),
				`wan2.6-t2i 要求像素总数在 ${minPixels}~${maxPixels} 范围内,当前 size=${sizeToValidate}。`,
				{ itemIndex },
			);
		}
	}
	if (size) {
		parameters.size = size;
	}
	let count = ensureNumber(countRaw);
	if (isZImage && count === undefined) {
		count = 1;
	}
	if (isZImage && count !== undefined && count !== 1) {
		throw new NodeOperationError(context.getNode(), 'z-image-turbo 目前仅支持生成 1 张图片。', {
			itemIndex,
		});
	}
	if (count !== undefined) {
		parameters.n = count;
	}
	const promptExtend = promptExtendRaw;
	if (typeof promptExtend === 'boolean') {
		parameters.prompt_extend = promptExtend;
	}
	const watermark = watermarkRaw;
	if (typeof watermark === 'boolean') {
		parameters.watermark = watermark;
	}
	const range = TEXT_TO_IMAGE_SEED_RANGE[model] ?? DEFAULT_SEED_RANGE;
	let seed = ensureNumber(seedRaw);
	if (randomizeSeed) {
		seed = randomInt(range.min, range.max + 1);
		parameters.seed = seed;
	}
	if (seed !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seed));
		parameters.seed = clamped;
	}
	const refStrength = ensureNumber(refStrengthRaw);
	if (supportsReference && refStrength !== undefined) {
		parameters.ref_strength = refStrength;
	}
	const refMode = typeof refModeRaw === 'string' ? refModeRaw.trim() : '';
	if (supportsReference && refMode) {
		parameters.ref_mode = refMode;
	}

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

function buildWanImage26Payload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'wanImage26Model', {
		defaultValue: 'wan2.6-image',
	});
	const instruction = getParameter<string>(context, itemIndex, 'wanImage26Instruction').trim();
	if (!instruction) {
		throw new NodeOperationError(context.getNode(), '请提供非空指令(wanImage26Instruction)。', {
			itemIndex,
		});
	}

	const enableInterleave = getParameter<boolean>(context, itemIndex, 'wanImage26EnableInterleave', {
		defaultValue: false,
	});
	const imagesRaw = getParameter<string | string[] | undefined>(
		context,
		itemIndex,
		'wanImage26Images',
		{
			defaultValue: undefined,
		},
	);
	const images = toStringArray(imagesRaw);

	if (enableInterleave) {
		if (images && images.length > 1) {
			throw new NodeOperationError(
				context.getNode(),
				'启用图文混排输出(enable_interleave=true)时,输入图片数量需为 0~1 张。',
				{ itemIndex },
			);
		}
	} else if (!images || images.length < 1 || images.length > 4) {
		throw new NodeOperationError(
			context.getNode(),
			'未启用图文混排输出(enable_interleave=false)时,输入图片数量需为 1~4 张。',
			{ itemIndex },
		);
	}

	const sizeRaw = getParameter<string | undefined>(context, itemIndex, 'wanImage26Size', {
		defaultValue: '1280*1280',
	});
	const size = typeof sizeRaw === 'string' ? sizeRaw.trim() : '';
	const parsedSize = parseWidthHeightFromSize(size);
	if (!parsedSize) {
		throw new NodeOperationError(
			context.getNode(),
			`wan2.6-image 的 size 格式应为 宽*高(可用 * / x / ×),例如 1280*1280。当前 size=${sizeRaw}。`,
			{ itemIndex },
		);
	}
	const { width, height } = parsedSize;
	const ratio = width / height;
	if (ratio < 0.25 || ratio > 4) {
		throw new NodeOperationError(
			context.getNode(),
			`wan2.6-image 要求宽高比在 1:4~4:1 范围内,当前 size=${size}。`,
			{ itemIndex },
		);
	}
	const pixels = width * height;
	const minPixels = 768 * 768;
	const maxPixels = 1280 * 1280;
	if (pixels < minPixels || pixels > maxPixels) {
		throw new NodeOperationError(
			context.getNode(),
			`wan2.6-image 要求像素总数在 ${minPixels}~${maxPixels} 范围内,当前 size=${size}。`,
			{ itemIndex },
		);
	}

	const negativePrompt = getParameter<string>(context, itemIndex, 'wanImage26NegativePrompt', {
		defaultValue: '',
	}).trim();
	const promptExtend = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'wanImage26AdvancedOptions.wanImage26PromptExtend',
		{
			defaultValue: true,
			fallback: ['wanImage26PromptExtend'],
		},
	);
	const watermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'wanImage26AdvancedOptions.wanImage26Watermark',
		{
			defaultValue: false,
			fallback: ['wanImage26Watermark'],
		},
	);
	const seedRaw = getParameter<number | undefined>(
		context,
		itemIndex,
		'wanImage26AdvancedOptions.wanImage26Seed',
		{
			defaultValue: undefined,
			fallback: ['wanImage26Seed'],
		},
	);
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'wanImage26AdvancedOptions.wanImage26RandomizeSeed',
		{
			defaultValue: false,
			fallback: ['wanImage26RandomizeSeed'],
		},
	);

	const count = enableInterleave
		? undefined
		: ensureNumber(
				getParameter<number>(context, itemIndex, 'wanImage26Count', { defaultValue: 1 }),
			);
	if (!enableInterleave && (count === undefined || count < 1 || count > 4)) {
		throw new NodeOperationError(context.getNode(), `n=${count} 不合法,仅支持 1~4。`, {
			itemIndex,
		});
	}

	const maxImages = enableInterleave
		? ensureNumber(
				getParameter<number>(context, itemIndex, 'wanImage26MaxImages', { defaultValue: 1 }),
			)
		: undefined;
	if (enableInterleave && (maxImages === undefined || maxImages < 1 || maxImages > 4)) {
		throw new NodeOperationError(context.getNode(), `max_images=${maxImages} 不合法,仅支持 1~4。`, {
			itemIndex,
		});
	}

	const messages: IDataObject[] = [
		{
			role: 'user',
			content: [
				{
					text: instruction,
				},
			],
		},
	];

	if (images && images.length > 0) {
		const content = messages[0].content as IDataObject[];
		for (const url of images) {
			content.push({ image: url });
		}
	}

	const parameters: IDataObject = {
		size,
		prompt_extend: promptExtend,
		watermark,
		enable_interleave: enableInterleave,
	};

	if (negativePrompt) {
		parameters.negative_prompt = negativePrompt;
	}

	const range = DEFAULT_SEED_RANGE;
	let seedValue = ensureNumber(seedRaw);
	if (randomizeSeed) {
		seedValue = randomInt(range.min, range.max + 1);
		if (range.min === 0 && seedValue === 0) {
			seedValue = Math.max(MIN_NON_ZERO_SEED, range.min + 1);
		}
	}
	if (seedValue !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seedValue));
		parameters.seed = clamped;
	}

	if (enableInterleave) {
		parameters.max_images = maxImages ?? 1;
	} else {
		parameters.n = count ?? 1;
	}

	return {
		model,
		input: { messages },
		parameters: pruneEmpty(parameters),
	};
}

function buildImageToImagePayload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'imageEditModel');
	const prompt = getParameter<string>(context, itemIndex, 'imageEditPrompt', {
		defaultValue: '',
	}).trim();
	const count = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageEditCount', {
			defaultValue: undefined,
		}),
	);

	if (model === 'wanx2.1-imageedit') {
		const func = getParameter<string>(context, itemIndex, 'imageEditFunction', {
			defaultValue: 'description_edit',
		});
		const baseImage = getParameter<string>(context, itemIndex, 'imageEditBaseImageUrl', {
			defaultValue: '',
		}).trim();
		if (!baseImage) {
			throw new NodeOperationError(context.getNode(), 'WanX 图像编辑需要提供 Base Image URL。', {
				itemIndex,
			});
		}
		const maskImage = getParameter<string>(context, itemIndex, 'imageEditMaskImageUrl', {
			defaultValue: '',
		}).trim();
		const leftScale = ensureNumber(
			getParameter<number | undefined>(context, itemIndex, 'imageEditLeftScale', {
				defaultValue: undefined,
			}),
		);
		const rightScale = ensureNumber(
			getParameter<number | undefined>(context, itemIndex, 'imageEditRightScale', {
				defaultValue: undefined,
			}),
		);
		const topScale = ensureNumber(
			getParameter<number | undefined>(context, itemIndex, 'imageEditTopScale', {
				defaultValue: undefined,
			}),
		);
		const bottomScale = ensureNumber(
			getParameter<number | undefined>(context, itemIndex, 'imageEditBottomScale', {
				defaultValue: undefined,
			}),
		);
		const upscaleFactor = ensureNumber(
			getParameter<number | undefined>(context, itemIndex, 'imageEditUpscaleFactor', {
				defaultValue: undefined,
			}),
		);
		const bestQuality = getParameter<boolean | undefined>(
			context,
			itemIndex,
			'imageEditBestQuality',
			{
				defaultValue: undefined,
			},
		);
		const limitImageSize = getParameter<boolean | undefined>(
			context,
			itemIndex,
			'imageEditLimitImageSize',
			{
				defaultValue: undefined,
			},
		);

		const input: IDataObject = {
			function: func,
			base_image_url: baseImage,
		};
		if (prompt) {
			input.prompt = prompt;
		}
		if (maskImage) {
			input.mask_image_url = maskImage;
		}

		const parameters: IDataObject = {};
		if (count !== undefined) {
			parameters.n = count;
		}
		if (leftScale !== undefined && leftScale > 0) {
			parameters.left_scale = leftScale;
		}
		if (rightScale !== undefined && rightScale > 0) {
			parameters.right_scale = rightScale;
		}
		if (topScale !== undefined && topScale > 0) {
			parameters.top_scale = topScale;
		}
		if (bottomScale !== undefined && bottomScale > 0) {
			parameters.bottom_scale = bottomScale;
		}
		if (upscaleFactor !== undefined && upscaleFactor > 0) {
			parameters.upscale_factor = upscaleFactor;
		}
		if (typeof bestQuality === 'boolean') {
			parameters.best_quality = bestQuality;
		}
		if (typeof limitImageSize === 'boolean') {
			parameters.limit_image_size = limitImageSize;
		}

		return {
			model,
			input: pruneEmpty(input),
			parameters: pruneEmpty(parameters),
		};
	}

	const imagesRaw = getParameter<string | string[] | undefined>(
		context,
		itemIndex,
		'imageEditImages',
		{
			defaultValue: undefined,
		},
	);
	const images = toStringArray(imagesRaw);
	if (!images || images.length === 0) {
		throw new NodeOperationError(
			context.getNode(),
			'请至少提供一张参考图像 URL(每行一个)At least one image URL is required for image-to-image editing.',
			{ itemIndex },
		);
	}
	if (images.length > 3) {
		throw new NodeOperationError(
			context.getNode(),
			'wan2.5-i2i-preview 最多支持 3 张输入图片(每行一个 URL)。',
			{ itemIndex },
		);
	}

	if (!prompt) {
		throw new NodeOperationError(context.getNode(), 'Wan 图像重绘需要提供 Prompt。', { itemIndex });
	}

	const negativePrompt = getParameter<string>(context, itemIndex, 'imageEditNegativePrompt', {
		defaultValue: '',
	}).trim();
	const promptExtend = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageEditAdvancedOptions.imageEditPromptExtend',
		{
			defaultValue: true,
			fallback: ['imageEditPromptExtend'],
		},
	);
	const size = getParameter<string | undefined>(context, itemIndex, 'imageEditSize', {
		defaultValue: undefined,
	});
	const watermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageEditAdvancedOptions.imageEditWatermark',
		{ defaultValue: undefined },
	);
	const seed = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageEditAdvancedOptions.imageEditSeed', {
			defaultValue: undefined,
		}),
	);
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageEditAdvancedOptions.imageEditRandomizeSeed',
		{ defaultValue: false },
	);

	const input: IDataObject = {
		prompt,
		images,
	};

	if (negativePrompt) {
		input.negative_prompt = negativePrompt;
	}

	const parameters: IDataObject = {};
	if (size) {
		parameters.size = size;
	}
	if (count !== undefined) {
		parameters.n = count;
	}
	if (typeof promptExtend === 'boolean') {
		parameters.prompt_extend = promptExtend;
	}
	if (typeof watermark === 'boolean') {
		parameters.watermark = watermark;
	}
	const range = IMAGE_EDIT_SEED_RANGE[model] ?? DEFAULT_SEED_RANGE;
	let seedValue = seed;
	if (randomizeSeed) {
		seedValue = randomInt(range.min, range.max + 1);
	}
	if (seedValue !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seedValue));
		parameters.seed = clamped;
	}

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

function buildImageOutpaintingPayload(
	context: IExecuteFunctions,
	itemIndex: number,
): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'imageOutpaintModel');
	const imageUrl = getParameter<string>(context, itemIndex, 'imageOutpaintImageUrl', {
		defaultValue: '',
	}).trim();
	if (!imageUrl) {
		throw new NodeOperationError(context.getNode(), '画面扩展需要提供原始图像 URL。', {
			itemIndex,
		});
	}

	const outputRatio = getParameter<string>(context, itemIndex, 'imageOutpaintOutputRatio', {
		defaultValue: '',
	}).trim();
	const xScale = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageOutpaintXScale', {
			defaultValue: undefined,
		}),
	);
	const yScale = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageOutpaintYScale', {
			defaultValue: undefined,
		}),
	);
	const leftOffset = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageOutpaintLeftOffset', {
			defaultValue: undefined,
		}),
	);
	const rightOffset = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageOutpaintRightOffset', {
			defaultValue: undefined,
		}),
	);
	const topOffset = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageOutpaintTopOffset', {
			defaultValue: undefined,
		}),
	);
	const bottomOffset = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageOutpaintBottomOffset', {
			defaultValue: undefined,
		}),
	);
	const angle = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageOutpaintAngle', {
			defaultValue: undefined,
		}),
	);
	const bestQuality = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageOutpaintBestQuality',
		{
			defaultValue: undefined,
		},
	);
	const limitImageSize = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageOutpaintLimitImageSize',
		{
			defaultValue: undefined,
		},
	);
	const addWatermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageOutpaintAddWatermark',
		{
			defaultValue: undefined,
		},
	);

	const input: IDataObject = {
		image_url: imageUrl,
	};

	const parameters: IDataObject = {};
	if (outputRatio) {
		parameters.output_ratio = outputRatio;
	}
	if (xScale !== undefined && xScale > 0) {
		parameters.x_scale = xScale;
	}
	if (yScale !== undefined && yScale > 0) {
		parameters.y_scale = yScale;
	}
	if (leftOffset !== undefined && leftOffset > 0) {
		parameters.left_offset = leftOffset;
	}
	if (rightOffset !== undefined && rightOffset > 0) {
		parameters.right_offset = rightOffset;
	}
	if (topOffset !== undefined && topOffset > 0) {
		parameters.top_offset = topOffset;
	}
	if (bottomOffset !== undefined && bottomOffset > 0) {
		parameters.bottom_offset = bottomOffset;
	}
	if (angle !== undefined && angle !== 0) {
		parameters.angle = angle;
	}
	if (typeof bestQuality === 'boolean') {
		parameters.best_quality = bestQuality;
	}
	if (typeof limitImageSize === 'boolean') {
		parameters.limit_image_size = limitImageSize;
	}
	if (typeof addWatermark === 'boolean') {
		parameters.add_watermark = addWatermark;
	}

	return {
		model,
		input,
		parameters: pruneEmpty(parameters),
	};
}

function buildMultimodalImageEditPayload(
	context: IExecuteFunctions,
	itemIndex: number,
): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'imageEditQwenModel');
	const instruction = getParameter<string>(context, itemIndex, 'imageEditQwenInstruction').trim();
	if (!instruction) {
		throw new NodeOperationError(
			context.getNode(),
			'请提供清晰的编辑指令 Provide a non-empty instruction to describe the desired edit.',
			{ itemIndex },
		);
	}

	const imagesRaw = getParameter<string | string[] | undefined>(
		context,
		itemIndex,
		'imageEditQwenImages',
		{
			defaultValue: undefined,
		},
	);
	const images = toStringArray(imagesRaw);
	if (!images || images.length === 0) {
		throw new NodeOperationError(
			context.getNode(),
			'请至少提供一张要编辑的图片 URL At least one image URL is required for Qwen image edit.',
			{ itemIndex },
		);
	}

	const contents: IDataObject[] = images.map((url) => ({ image: url }));
	contents.push({ text: instruction });

	const input: IDataObject = {
		messages: [
			{
				role: 'user',
				content: contents,
			},
		],
	};

	const parameters: IDataObject = {};
	const negativePrompt = getParameter<string>(context, itemIndex, 'imageEditQwenNegativePrompt', {
		defaultValue: '',
	}).trim();
	if (negativePrompt) {
		parameters.negative_prompt = negativePrompt;
	}

	const promptExtend = getParameter<boolean>(context, itemIndex, 'imageEditQwenAdvancedOptions.imageEditQwenPromptExtend', {
		defaultValue: true,
		fallback: ['imageEditQwenPromptExtend'],
	});
	parameters.prompt_extend = promptExtend;

	const count = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'imageEditQwenCount', {
			defaultValue: undefined,
		}),
	);
	if (count !== undefined) {
		if (model === 'qwen-image-edit' && count !== 1) {
			throw new NodeOperationError(
				context.getNode(),
				'qwen-image-edit 仅支持输出 1 张图片,请将图片数量设置为 1.',
				{ itemIndex },
			);
		}
		if ((model === 'qwen-image-edit-plus' || model === 'qwen-image-edit-max') && count > 6) {
			throw new NodeOperationError(
				context.getNode(),
				'qwen-image-edit-plus 与 qwen-image-edit-max 最多支持输出 6 张图片,请调整图片数量.',
				{ itemIndex },
			);
		}
		parameters.n = count;
	}

	const watermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageEditQwenAdvancedOptions.imageEditQwenWatermark',
		{
			defaultValue: undefined,
			fallback: ['imageEditQwenWatermark'],
		},
	);
	if (typeof watermark === 'boolean') {
		parameters.watermark = watermark;
	}

	const seed = getParameter<number | undefined>(
		context,
		itemIndex,
		'imageEditQwenAdvancedOptions.imageEditQwenSeed',
		{ defaultValue: undefined, fallback: ['imageEditQwenSeed'] },
	);
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'imageEditQwenAdvancedOptions.imageEditQwenRandomizeSeed',
		{ defaultValue: false, fallback: ['imageEditQwenRandomizeSeed'] },
	);
	const range = IMAGE_EDIT_SEED_RANGE[model] ?? DEFAULT_SEED_RANGE;
	let seedValue = ensureNumber(seed);
	if (randomizeSeed) {
		seedValue = randomInt(range.min, range.max + 1);
	}
	if (seedValue !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seedValue));
		parameters.seed = clamped;
	}

	return {
		model,
		input,
		parameters: pruneEmpty(parameters),
	};
}

/**
/**
 * 首尾帧图生视频 payload 构建。
 * Builds the payload for first-and-last frame interpolation.
 * @param context 节点执行上下文 (execution context)
 * @param itemIndex 当前数据项索引 (current item index)
 * @returns 请求 envelope (request envelope)
 */
function buildFirstLastFramePayload(
	context: IExecuteFunctions,
	itemIndex: number,
): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'firstLastModel');
	const prompt = getParameter<string>(context, itemIndex, 'firstLastPrompt', { defaultValue: '' });
	const firstFrameUrl = getParameter<string>(context, itemIndex, 'firstLastFirstFrameUrl');
	const lastFrameUrl = getParameter<string>(context, itemIndex, 'firstLastLastFrameUrl');
	const negativePrompt = getParameter<string>(context, itemIndex, 'firstLastNegativePrompt', {
		defaultValue: '',
	});
	const template = getParameter<string>(context, itemIndex, 'firstLastTemplate', {
		defaultValue: '',
	});
	const resolution = getParameter<string>(context, itemIndex, 'firstLastResolution', {
		defaultValue: '',
	});
	const promptExtend = getParameter<boolean>(context, itemIndex, 'firstLastPromptExtend', {
		defaultValue: true,
	});
	const watermark = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'firstLastAdvancedOptions.firstLastWatermark',
		{ defaultValue: undefined, fallback: ['firstLastWatermark'] },
	);
	const seed = getParameter<number | undefined>(
		context,
		itemIndex,
		'firstLastAdvancedOptions.firstLastSeed',
		{ defaultValue: undefined, fallback: ['firstLastSeed'] },
	);
	const randomizeSeed = getParameter<boolean | undefined>(
		context,
		itemIndex,
		'firstLastAdvancedOptions.firstLastRandomizeSeed',
		{
			defaultValue: false,
			fallback: ['firstLastRandomizeSeed'],
		},
	);

	const input: IDataObject = {
		first_frame_url: firstFrameUrl,
		last_frame_url: lastFrameUrl,
	};

	if (prompt) {
		input.prompt = prompt;
	}
	if (negativePrompt) {
		input.negative_prompt = negativePrompt;
	}
	if (template) {
		input.template = template;
	}

	// 允许用户自定义 input 字段(JSON 覆盖)
	Object.assign(input, parseJsonParameter(context, 'firstLastInputJson', itemIndex));

	const parameters: IDataObject = {};
	if (resolution) {
		parameters.resolution = resolution;
	}
	parameters.prompt_extend = promptExtend;
	if (watermark !== undefined) {
		parameters.watermark = watermark;
	}
	const range = DEFAULT_SEED_RANGE;
	let seedValue = ensureNumber(seed);
	if (randomizeSeed) {
		seedValue = randomInt(range.min, range.max + 1);
	}
	if (seedValue !== undefined) {
		const clamped = Math.max(range.min, Math.min(range.max, seedValue));
		parameters.seed = clamped;
	}

	// 允许用户自定义 parameters 字段(JSON 覆盖)
	Object.assign(parameters, parseJsonParameter(context, 'firstLastParametersJson', itemIndex));

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}

/**
/**
 * 视频编辑与特效 payload 构建。
 * Builds the payload for video editing and enhancement operations.
 * @param context 节点执行上下文 (execution context)
 * @param itemIndex 当前数据项索引 (current item index)
 * @returns 请求 envelope (request envelope)
 */
function buildVideoEditingPayload(context: IExecuteFunctions, itemIndex: number): RequestEnvelope {
	const model = getParameter<string>(context, itemIndex, 'editingModel');
	const func = getParameter<string>(context, itemIndex, 'editingFunction');
	const prompt = getParameter<string>(context, itemIndex, 'editingPrompt', { defaultValue: '' });
	const videoUrl = getParameter<string>(context, itemIndex, 'editingVideoUrl', {
		defaultValue: '',
	});
	const maskImageUrl = getParameter<string>(context, itemIndex, 'editingMaskImageUrl', {
		defaultValue: '',
	});
	const maskFrameId = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'editingMaskFrameId', {
			defaultValue: undefined,
		}),
	);
	const maskType = getParameter<string>(context, itemIndex, 'editingMaskType', {
		defaultValue: '',
	});
	const expandRatio = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'editingExpandRatio', {
			defaultValue: undefined,
		}),
	);
	const firstClipUrl = getParameter<string>(context, itemIndex, 'editingFirstClipUrl', {
		defaultValue: '',
	});
	const controlCondition = getParameter<string>(context, itemIndex, 'editingControlCondition', {
		defaultValue: '',
	});
	const targets = toStringArray(
		getParameter<string | string[] | undefined>(context, itemIndex, 'editingObjectOrBackground', {
			defaultValue: [],
		}),
	);
	const topScale = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'editingOutpaintingTopScale', {
			defaultValue: undefined,
		}),
	);
	const bottomScale = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'editingOutpaintingBottomScale', {
			defaultValue: undefined,
		}),
	);
	const leftScale = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'editingOutpaintingLeftScale', {
			defaultValue: undefined,
		}),
	);
	const rightScale = ensureNumber(
		getParameter<number | undefined>(context, itemIndex, 'editingOutpaintingRightScale', {
			defaultValue: undefined,
		}),
	);
	const referenceImages = toStringArray(
		getParameter<string | string[] | undefined>(context, itemIndex, 'editingReferenceImages', {
			defaultValue: '',
		}),
	);

	const input: IDataObject = {
		function: func,
	};

	if (prompt) {
		input.prompt = prompt;
	}
	if (referenceImages && referenceImages.length > 0) {
		input.ref_images_url = referenceImages;
	}
	if (videoUrl) {
		input.video_url = videoUrl;
	}
	if (maskImageUrl) {
		input.mask_image_url = maskImageUrl;
	}
	if (maskFrameId !== undefined) {
		input.mask_frame_id = maskFrameId;
	}
	if (firstClipUrl) {
		input.first_clip_url = firstClipUrl;
	}

	// 允许用户自定义 input 字段(JSON 覆盖)
	Object.assign(input, parseJsonParameter(context, 'editingInputJson', itemIndex));

	const parameters: IDataObject = {};
	if (maskType) {
		parameters.mask_type = maskType;
	}
	if (expandRatio !== undefined) {
		parameters.expand_ratio = expandRatio;
	}
	if (controlCondition) {
		parameters.control_condition = controlCondition;
	}
	if (targets && targets.length > 0) {
		parameters.obj_or_bg = targets;
	}

	// 控制网图像控制条件(control condition list)
	if (
		topScale !== undefined ||
		bottomScale !== undefined ||
		leftScale !== undefined ||
		rightScale !== undefined
	) {
		if (topScale !== undefined) parameters.top_scale = topScale;
		if (bottomScale !== undefined) parameters.bottom_scale = bottomScale;
		if (leftScale !== undefined) parameters.left_scale = leftScale;
		if (rightScale !== undefined) parameters.right_scale = rightScale;
	}

	// 允许用户自定义 parameters 字段(JSON 覆盖)
	Object.assign(parameters, parseJsonParameter(context, 'editingParametersJson', itemIndex));

	return {
		model,
		input: pruneEmpty(input),
		parameters: pruneEmpty(parameters),
	};
}
