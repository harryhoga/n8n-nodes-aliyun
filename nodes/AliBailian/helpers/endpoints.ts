import type {
	EndpointConfig,
	AliBailianAudioOperation,
	AliBailianImageOperation,
	AliBailianVideoOperation,
	AliBailianVisionOperation,
} from './types';

export const VIDEO_ENDPOINTS: Record<AliBailianVideoOperation, EndpointConfig> = {
	textToVideo: {
		method: 'POST',
		path: '/services/aigc/video-generation/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	firstFrameToVideo: {
		method: 'POST',
		path: '/services/aigc/video-generation/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	referenceToVideo: {
		method: 'POST',
		path: '/services/aigc/video-generation/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	firstLastFrameToVideo: {
		method: 'POST',
		path: '/services/aigc/image2video/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	emojiVideo: {
		method: 'POST',
		path: '/services/aigc/image2video/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	videoEditing: {
		method: 'POST',
		path: '/services/aigc/video-generation/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	videoRetalk: {
		method: 'POST',
		path: '/services/aigc/image2video/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	videoAnimateMove: {
		method: 'POST',
		path: '/services/aigc/image2video/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	videoAnimateMix: {
		method: 'POST',
		path: '/services/aigc/image2video/video-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
};

export const IMAGE_ENDPOINTS: Record<AliBailianImageOperation, EndpointConfig> = {
	textToImage: {
		method: 'POST',
		path: '/services/aigc/text2image/image-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	imageToImage: {
		method: 'POST',
		path: '/services/aigc/image2image/image-synthesis',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	wanImage26: {
		method: 'POST',
		path: '/services/aigc/image-generation/generation',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
	multimodalEdit: {
		method: 'POST',
		path: '/services/aigc/multimodal-generation/generation',
	},
	imageOutpainting: {
		method: 'POST',
		path: '/services/aigc/image2image/out-painting',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
};

export const AUDIO_ENDPOINTS: Record<AliBailianAudioOperation, EndpointConfig> = {
	textToSpeech: {
		method: 'POST',
		path: '/services/aigc/multimodal-generation/generation',
	},
	recordedTranscription: {
		method: 'POST',
		path: '/services/audio/asr/transcription',
		requiresAsyncHeader: true,
		expectsTask: true,
	},
};

export const VISION_ENDPOINTS: Record<AliBailianVisionOperation, EndpointConfig> = {
	visionUnderstand: {
		method: 'POST',
		path: '/services/aigc/multimodal-generation/generation',
	},
};

export const TASK_ENDPOINT_BASE = '/tasks';

export const EMOJI_DETECT_ENDPOINT: EndpointConfig = {
	method: 'POST',
	path: '/services/aigc/image2video/face-detect',
};
