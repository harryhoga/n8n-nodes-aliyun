import type { INodeProperties } from 'n8n-workflow';

import {
	VIDEO_RETALK_MODEL_OPTIONS,
	ANIMATE_MIX_MODE_OPTIONS,
	ANIMATE_MOVE_MODE_OPTIONS,
	DEFAULT_ANIMATE_MIX_MODEL,
	DEFAULT_ANIMATE_MOVE_MODEL,
} from '../helpers/constants';

export const videoOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Animate Mix | 视频换人',
				value: 'videoAnimateMix',
				action: 'Swap faces in a video | 视频换脸',
				description:
					'Wan Animate Mix replaces the subject in a background video with a portrait image | 通义万相 Animate Mix 模型,可将目标人像替换到背景视频中',
			},
			{
				name: 'Animate Move | 图生动作',
				value: 'videoAnimateMove',
				action: 'Animate a portrait with a motion clip | 图生动作生成',
				description:
					'Wan Animate Move drives a still portrait using the motion from a reference video | 通义万相 Animate Move 模型,利用驱动视频让静态人像动起来',
			},
			{
				name: 'Emoji Video | Emoji 视频生成',
				value: 'emojiVideo',
				action: 'Create an animated emoji clip | 生成动效表情包',
				description:
					'Generate animated emoji videos based on a portrait image and a template | 根据人像图片与模板生成动效表情包视频',
			},
			{
				name: 'Image to Video (First & Last Frames) | 图生视频(首尾帧)',
				value: 'firstLastFrameToVideo',
				action: 'Animate between first and last frames | 首尾帧补间生成视频',
				description: 'Blend first and last keyframes into a clip | 将首尾关键帧补间生成完整视频',
			},
			{
				name: 'Image to Video (First Frame) | 图生视频(首帧)',
				value: 'firstFrameToVideo',
				action: 'Animate from first frame | 单帧生成视频',
				description: 'Animate a single keyframe into a video | 让单张关键帧图像生成连贯视频',
			},
			{
				name: 'Reference to Video | 参考生视频(wan2.6)',
				value: 'referenceToVideo',
				action: 'Generate a video with reference clips | 参考视频生成',
				description:
					'Wan 2.6 Reference-to-Video uses reference video clips plus text to generate a new video | 通义万相 2.6 参考生视频: 结合参考视频与提示词生成新视频',
			},
			{
				name: 'Text to Video | 文生视频',
				value: 'textToVideo',
				action: 'Generate a video from text | 文本生成视频',
				description: 'Generate a video from a text prompt | 根据文本提示词生成视频',
			},
			{
				name: 'Video Editing & Effects | 视频编辑与特效',
				value: 'videoEditing',
				action: 'Apply video editing | 应用视频编辑',
				description:
					'Apply Aliyun Bailian editing capabilities to existing footage | 对现有素材应用通义万相提供的编辑能力',
			},
			{
				name: 'Video Retalk (Lip Sync) | VideoRetalk 口型复刻',
				value: 'videoRetalk',
				action: 'Generate lip synced talking video | 生成口型同步视频',
				description:
					'Replace lip movements using VideoRetalk with provided video and audio | 使用 VideoRetalk 将音频口型同步到目标视频',
			},
		],
		default: 'textToVideo',
		displayOptions: {
			show: {
				resource: ['video'],
			},
		},
	},
];

export const videoFields: INodeProperties[] = [
	/*****************textModel*****************/
	{
		displayName: 'Model',
		name: 'textModel',
		type: 'options',
		options: [
			{
				name: 'Wan 2.6 Text-to-Video',
				value: 'wan2.6-t2v',
			},
			{
				name: 'Wanx2.5 Text-to-Video Preview',
				value: 'wan2.5-t2v-preview',
			},
			{
				name: 'Wanx2.2 Text-to-Video Plus',
				value: 'wan2.2-t2v-plus',
			},
			{
				name: 'Wanx2.1 Text-to-Video Turbo',
				value: 'wanx2.1-t2v-turbo',
			},
		],
		default: 'wan2.5-t2v-preview',
		required: true,
		description: 'Select the Aliyun Bailian text-to-video model version',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
			},
		},
	},
	{
		displayName: 'Prompt | 文本提示词',
		name: 'textPrompt',
		type: 'string',
		required: true,
		typeOptions: {
			rows: 6,
		},
		placeholder: 'A cute cat sitting on a sofa | 一只可爱的猫坐在沙发上',
		default: 'A cute cat sitting on a sofa | 一只可爱的猫坐在沙发上',
		description:
			'Detailed natural-language prompt that drives the generation | 详细描述要生成的内容',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
			},
		},
	},
	{
		displayName: 'Negative Prompt | 反向提示词',
		name: 'textNegativePrompt',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		placeholder: 'blurry, low quality | 模糊、低质量',
		default: 'blurry, low quality | 模糊、低质量',
		description:
			'Optional instructions describing what to avoid in the clip | 可选,列出需要避免的内容',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
			},
		},
	},
	{
		displayName: 'Size Name or ID',
		name: 'textSize',
		type: 'options',
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		hint: 'The output image resolution, in width*height format. The default value and constraints vary by model version.',
		typeOptions: {
			loadOptionsDependsOn: ['textModel'],
			loadOptionsMethod: 'getTextToVideoSizes',
		},
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
			},
		},
	},
	// {
	// 	displayName: 'Confirm Pricing',
	// 	name: 'textConfirmPricing',
	// 	type: 'boolean',
	// 	default: false,
	// 	description:
	// 		'Whether you have confirmed the pricing for the selected model and resolution (fee = unit price x duration) before running',
	// 	displayOptions: {
	// 		show: {
	// 			resource: ['video'],
	// 			operation: ['textToVideo'],
	// 		},
	// 	},
	// },
	{
		displayName: 'Duration (Seconds)',
		name: 'textDurationPreview',
		type: 'options',
		options: [
			{
				name: '5',
				value: 5,
			},
			{
				name: '10',
				value: 10,
			},
		],
		default: 10,
		required: true,
		description: 'Requested clip length supported by the selected model',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wan2.5-t2v-preview'],
			},
		},
	},
	{
		displayName: 'Duration (Seconds)',
		name: 'textDuration26',
		type: 'options',
		options: [
			{
				name: '5',
				value: 5,
			},
			{
				name: '10',
				value: 10,
			},
			{
				name: '15',
				value: 15,
			},
		],
		default: 5,
		required: true,
		description: 'Requested clip length supported by the selected model',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wan2.6-t2v'],
			},
		},
	},
	{
		displayName: 'Duration (Seconds)',
		name: 'textDurationPlus',
		type: 'options',
		options: [
			{
				name: '5',
				value: 5,
			},
		],
		default: 5,
		required: true,
		description: 'Requested clip length supported by the selected model',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wan2.2-t2v-plus'],
			},
		},
	},
	{
		displayName: 'Duration (Seconds)',
		name: 'textDurationTurbo',
		type: 'options',
		options: [
			{
				name: '5',
				value: 5,
			},
		],
		default: 5,
		required: true,
		description: 'Requested clip length supported by the selected model',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wanx2.1-t2v-turbo'],
			},
		},
	},
	{
		displayName: 'Duration (Seconds)',
		name: 'textDurationPro',
		type: 'options',
		options: [
			{
				name: '5',
				value: 5,
			},
		],
		default: 5,
		required: true,
		description: 'Requested clip length supported by the selected model',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wanx2.1-t2v-plus'],
			},
		},
	},
	{
		displayName: 'Auto Enhance Prompt',
		name: 'textPromptExtend',
		type: 'boolean',
		default: true,
		description: 'Whether Aliyun Bailian prompt optimization is enabled for richer scene details',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
			},
		},
	},
	{
		displayName: 'Shot Type | 镜头模式',
		name: 'textShotType',
		type: 'options',
		options: [
			{ name: 'Single Shot | 单镜头', value: 'single' },
			{ name: 'Multi Shot | 多镜头', value: 'multi' },
		],
		default: 'single',
		description:
			'Multi-shot is only effective when Auto Enhance Prompt is enabled (wan2.6) | 多镜头仅在开启提示词优化时生效(wan2.6)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wan2.6-t2v'],
			},
		},
	},
	{
		displayName: 'Generate Audio',
		name: 'textAudio',
		type: 'boolean',
		default: true,
		description: 'Whether Aliyun Bailian auto-dubs audio when the model supports it',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wan2.5-t2v-preview', 'wan2.6-t2v'],
			},
		},
	},
	{
		displayName: 'Audio URL',
		name: 'textAudioUrl',
		type: 'string',
		default: '',
		description: 'Public URL to a background audio track. Supported by wan2.5 preview and wan2.6.',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
				textModel: ['wan2.5-t2v-preview', 'wan2.6-t2v'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'textAdvancedOptions',
		placeholder: 'Add Option',
		type: 'collection',
		default: {},
		options: [
			{
				displayName: 'Embed Watermark',
				name: 'textWatermark',
				type: 'boolean',
				default: false,
				description: 'Whether to add the AI watermark to the lower-right corner',
			},
			{
				displayName: 'Seed',
				name: 'textSeed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
				},
				description: 'Optional deterministic seed. Leave at 0 to randomize.',
			},
			{
				displayName: 'Seed Randomize | 随机生成种子',
				name: 'textRandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入的种子并在运行时随机生成',
			},
		],
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['textToVideo'],
			},
		},
	},
	// {
	//   displayName: 'Input JSON Overrides',
	//   name: 'textInputJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Merge raw JSON into the input section for rarely-used fields.',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'textToVideo'
	//       ]
	//     }
	//   }
	// },
	// {
	//   displayName: 'Parameters JSON Overrides',
	//   name: 'textParametersJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Merge raw JSON into the parameters section for advanced tuning.',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'textToVideo'
	//       ]
	//     }
	//   }
	// },
	/*****************firstFrameModel*****************/
	{
		displayName: 'Model',
		name: 'firstFrameModel',
		type: 'options',
		options: [
			{
				name: 'Wan 2.6 Image-to-Video',
				value: 'wan2.6-i2v',
			},
			{
				name: 'Wan2.1 Image-to-Video Plus',
				value: 'wanx2.1-i2v-plus',
			},
			{
				name: 'Wan2.1 Image-to-Video Turbo',
				value: 'wanx2.1-i2v-turbo',
			},
			{
				name: 'Wan2.2 Image-to-Video Flash',
				value: 'wan2.2-i2v-flash',
			},
			{
				name: 'Wan2.2 Image-to-Video Plus',
				value: 'wan2.2-i2v-plus',
			},
			{
				name: 'Wan2.5 Image-to-Video Preview',
				value: 'wan2.5-i2v-preview',
			},
		],
		default: 'wan2.5-i2v-preview',
		required: true,
		description: 'Select the model that will animate the keyframe',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Keyframe Image URL or Base64',
		name: 'firstFrameImageUrl',
		type: 'string',
		required: true,
		typeOptions: {
			rows: 1,
		},
		placeholder: '',
		description: 'HTTP(S) URL or data URI that holds the starting keyframe',
		default: '',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Prompt | 文本提示词',
		name: 'firstFramePrompt',
		type: 'string',
		typeOptions: {
			rows: 6,
		},
		placeholder: 'A cinematic sunrise over the ocean | 一幅电影感的海上日出',
		default: 'A cinematic sunrise over the ocean | 一幅电影感的海上日出',
		description: 'Scene guidance blended with the visual keyframe | 与关键帧融合的场景提示',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Negative Prompt | 反向提示词',
		name: 'firstFrameNegativePrompt',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		placeholder: 'compression artifacts, low detail | 压缩瑕疵、低细节',
		default: 'compression artifacts, low detail | 压缩瑕疵、低细节',
		description: 'Optional list of undesired concepts or artefacts | 可选,列出不希望出现的瑕疵',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Effect Template',
		name: 'firstFrameTemplate',
		type: 'string',
		default: '',
		description:
			'Optional preset name for applying a Wan animation effect. Leave empty to disable effects. When enabled, the text prompt is ignored. Example: flying. | 可选特效模板名称,启用后模型会忽略文本提示,留空表示不使用特效,例如 flying。',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Audio URL',
		name: 'firstFrameAudioUrl',
		type: 'string',
		default: '',
		description: 'Custom soundtrack URL. Supported by wan2.5 preview and wan2.6.',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
				firstFrameModel: ['wan2.5-i2v-preview', 'wan2.6-i2v'],
			},
		},
	},
	{
		displayName: 'Duration Name or ID',
		name: 'firstFrameDuration',
		type: 'options',
		default: '',
		required: true,
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		hint: 'Clip duration supported by the selected model (seconds). Pricing is billed per second. Example: 5. | 不同模型支持的时长各不相同(单位秒),费用按秒计费。例如：5。',
		typeOptions: {
			loadOptionsDependsOn: ['firstFrameModel'],
			loadOptionsMethod: 'getFirstFrameDurations',
		},
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Resolution Name or ID',
		name: 'firstFrameResolution',
		type: 'options',
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		hint: 'Resolution tier affects pricing (for the same model: 1080P > 720P > 480P). Resolution only changes clarity; the aspect ratio follows the source image. Example: 1080P. | 分辨率档位会影响计费(同一模型下 1080P > 720P > 480P),仅变化清晰度,宽高比沿用输入比例。例如：1080P。',
		typeOptions: {
			loadOptionsDependsOn: ['firstFrameModel'],
			loadOptionsMethod: 'getFirstFrameResolutions',
		},
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Auto Enhance Prompt',
		name: 'firstFramePromptExtend',
		type: 'boolean',
		default: true,
		description: 'Whether Aliyun Bailian expands the prompt for richer motion cues',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Shot Type | 镜头模式',
		name: 'firstFrameShotType',
		type: 'options',
		options: [
			{ name: 'Single Shot | 单镜头', value: 'single' },
			{ name: 'Multi Shot | 多镜头', value: 'multi' },
		],
		default: 'single',
		description:
			'Multi-shot is only effective when Auto Enhance Prompt is enabled (wan2.6) | 多镜头仅在开启提示词优化时生效(wan2.6)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
				firstFrameModel: ['wan2.6-i2v'],
			},
		},
	},
	{
		displayName: 'Generate Audio',
		name: 'firstFrameAudio',
		type: 'boolean',
		default: true,
		description:
			'Whether automatic vocalisation is enabled when supported (wan2.5 preview, wan2.6)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
				firstFrameModel: ['wan2.5-i2v-preview', 'wan2.6-i2v'],
			},
		},
	},
	/*****************referenceToVideo*****************/
	{
		displayName: 'Model',
		name: 'referenceModel',
		type: 'options',
		options: [
			{
				name: 'Wan 2.6 Reference-to-Video',
				value: 'wan2.6-r2v',
			},
		],
		default: 'wan2.6-r2v',
		required: true,
		description: 'Select the reference-to-video model (wan2.6 only) | 参考生视频模型(wan2.6)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Reference Video URLs | 参考视频 URL(1-3 个)',
		name: 'referenceVideoUrls',
		type: 'string',
		required: true,
		typeOptions: {
			rows: 4,
		},
		default: '',
		placeholder: 'https://example.com/ref1.mp4\\nhttps://example.com/ref2.mp4',
		description:
			'One to three HTTP(S) video URLs, one per line | 参考视频地址(1-3 个),每行一个 URL',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Prompt | 文本提示词',
		name: 'referencePrompt',
		type: 'string',
		required: true,
		typeOptions: {
			rows: 6,
		},
		default: '',
		placeholder: 'A cinematic tracking shot in a neon city | 霓虹城市中的电影级跟拍镜头',
		description: 'Text prompt that guides the generation | 文本提示词,用于引导生成',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Negative Prompt | 反向提示词',
		name: 'referenceNegativePrompt',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		default: '',
		placeholder: 'blurry, low quality | 模糊、低质量',
		description:
			'Optional instructions describing what to avoid in the clip | 可选,列出需要避免的内容',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Size Name or ID',
		name: 'referenceSize',
		type: 'options',
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		hint: 'Output video resolution in width*height format | 输出分辨率(宽*高)',
		typeOptions: {
			loadOptionsDependsOn: ['referenceModel'],
			loadOptionsMethod: 'getReferenceToVideoSizes',
		},
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Duration (Seconds)',
		name: 'referenceDuration',
		type: 'options',
		options: [
			{ name: '5', value: 5 },
			{ name: '10', value: 10 },
		],
		default: 5,
		required: true,
		description: 'Requested clip length supported by the selected model',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Shot Type | 镜头模式',
		name: 'referenceShotType',
		type: 'options',
		options: [
			{ name: 'Single Shot | 单镜头', value: 'single' },
			{ name: 'Multi Shot | 多镜头', value: 'multi' },
		],
		default: 'single',
		description: 'Select single/multi shot mode (wan2.6) | 选择单镜头/多镜头(wan2.6)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Generate Audio',
		name: 'referenceAudio',
		type: 'boolean',
		default: true,
		description: 'Whether the model will generate audio when supported | 是否生成音频(模型支持时)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'referenceAdvancedOptions',
		placeholder: 'Add Option',
		type: 'collection',
		default: {},
		options: [
			{
				displayName: 'Embed Watermark',
				name: 'referenceWatermark',
				type: 'boolean',
				default: false,
				description: 'Whether to add the AI watermark to the lower-right corner',
			},
			{
				displayName: 'Seed',
				name: 'referenceSeed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
				},
				description: 'Optional deterministic seed. Leave at 0 to randomize.',
			},
			{
				displayName: 'Seed Randomize | 随机生成种子',
				name: 'referenceRandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入的种子并在运行时随机生成',
			},
		],
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['referenceToVideo'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'firstFrameAdvancedOptions',
		placeholder: 'Add Option',
		type: 'collection',
		default: {},
		options: [
			{
				displayName: 'Embed Watermark',
				name: 'firstFrameWatermark',
				type: 'boolean',
				default: false,
				description: 'Whether to include the default AI watermark in the output',
			},
			{
				displayName: 'Seed',
				name: 'firstFrameSeed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
				},
				description: 'Optional deterministic seed. Use 0 for random.',
			},
			{
				displayName: 'Seed Randomize | 随机生成种子',
				name: 'firstFrameRandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入的种子并在运行时随机生成',
			},
		],
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstFrameToVideo'],
			},
		},
	},
	// {
	//   displayName: 'Input JSON Overrides',
	//   name: 'firstFrameInputJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Merge additional key/value pairs into the input payload',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'firstFrameToVideo'
	//       ]
	//     }
	//   }
	// },
	// {
	//   displayName: 'Parameters JSON Overrides',
	//   name: 'firstFrameParametersJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Merge rarely-used parameters e.g. motion amplification',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'firstFrameToVideo'
	//       ]
	//     }
	//   }
	// },
	{
		displayName: 'Model',
		name: 'firstLastModel',
		type: 'options',
		options: [
			{
				name: 'Wan2.2 Keyframe-to-Video Flash',
				value: 'wan2.2-kf2v-flash',
			},
			{
				name: 'Wanx2.1 Keyframe-to-Video Plus',
				value: 'wanx2.1-kf2v-plus',
			},
		],
		default: 'wanx2.1-kf2v-plus',
		required: true,
		description: 'Model variant tuned for start-end frame constraints',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'First Frame URL/Base64',
		name: 'firstLastFirstFrameUrl',
		type: 'string',
		default: '',
		required: true,
		typeOptions: {
			rows: 4,
		},
		description: 'Starting keyframe (image URL or data URI)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Last Frame URL/Base64',
		name: 'firstLastLastFrameUrl',
		type: 'string',
		default: '',
		required: true,
		typeOptions: {
			rows: 4,
		},
		description: 'Ending keyframe (image URL or data URI)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Prompt',
		name: 'firstLastPrompt',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 5,
		},
		description: 'Narrative prompt blended with the two keyframes',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Negative Prompt',
		name: 'firstLastNegativePrompt',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 4,
		},
		description: 'Elements to suppress in the generated clip',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Effect Template',
		name: 'firstLastTemplate',
		type: 'string',
		default: '',
		description: 'Optional motion template aligned with keyframe content',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Resolution',
		name: 'firstLastResolution',
		type: 'options',
		options: [
			{
				name: '480P',
				value: '480P',
			},
			{
				name: '720P',
				value: '720P',
			},
		],
		default: '720P',
		description: 'Available resolution tiers for keyframe interpolation',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Auto Enhance Prompt',
		name: 'firstLastPromptExtend',
		type: 'boolean',
		default: true,
		description: 'Whether Aliyun Bailian rewrites prompts for smoother transitions',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	{
		displayName: 'Advanced Options',
		name: 'firstLastAdvancedOptions',
		placeholder: 'Add Option',
		type: 'collection',
		default: {},
		options: [
			{
				displayName: 'Embed Watermark',
				name: 'firstLastWatermark',
				type: 'boolean',
				default: false,
				description: 'Whether to add the Aliyun Bailian watermark to the rendered video',
			},
			{
				displayName: 'Seed',
				name: 'firstLastSeed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
				},
				description: 'Deterministic seed value. Use 0 to randomize.',
			},
			{
				displayName: 'Seed Randomize | 随机生成种子',
				name: 'firstLastRandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入的种子并在运行时随机生成',
			},
		],
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['firstLastFrameToVideo'],
			},
		},
	},
	// {
	//   displayName: 'Input JSON Overrides',
	//   name: 'firstLastInputJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Merge raw JSON into the request input block',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'firstLastFrameToVideo'
	//       ]
	//     }
	//   }
	// },
	// {
	//   displayName: 'Parameters JSON Overrides',
	//   name: 'firstLastParametersJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Merge raw JSON into the parameters block',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'firstLastFrameToVideo'
	//       ]
	//     }
	//   }
	// },
	{
		displayName: 'Model',
		name: 'editingModel',
		type: 'options',
		options: [
			{
				name: 'Wanx2.1 VACE Plus',
				value: 'wanx2.1-vace-plus',
			},
		],
		default: 'wanx2.1-vace-plus',
		required: true,
		description:
			'Unified video editing model covering reference, repainting, edits, extension and outpainting',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
			},
		},
	},
	{
		displayName: 'Function',
		name: 'editingFunction',
		type: 'options',
		options: [
			{
				name: 'Image Reference',
				value: 'image_reference',
				description: 'Generate video using reference images plus prompt',
			},
			{
				name: 'Video Edit (Mask Based)',
				value: 'video_edit',
				description: 'Apply localized edits using mask frames',
			},
			{
				name: 'Video Extension',
				value: 'video_extension',
				description: 'Extend a clip with seamless continuation',
			},
			{
				name: 'Video Outpainting',
				value: 'video_outpainting',
				description: 'Expand spatial canvas around the clip',
			},
			{
				name: 'Video Repainting',
				value: 'video_repainting',
				description: 'Stylise or restyle a full video clip',
			},
		],
		default: 'image_reference',
		required: true,
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
			},
		},
	},
	{
		displayName: 'Prompt',
		name: 'editingPrompt',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 5,
		},
		description: 'Scene description to drive the edit',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
			},
		},
	},
	{
		displayName: 'Reference Images',
		name: 'editingReferenceImages',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 4,
		},
		description:
			'List of URLs or data URIs (comma or newline separated). Used by image reference function.',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['image_reference'],
			},
		},
	},
	{
		displayName: 'Video URL',
		name: 'editingVideoUrl',
		type: 'string',
		default: '',
		description: 'Source video to edit or stylise',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_repainting', 'video_edit', 'video_outpainting'],
			},
		},
	},
	{
		displayName: 'Mask Image URL',
		name: 'editingMaskImageUrl',
		type: 'string',
		default: '',
		description: 'PNG mask for the edit region (video_edit)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_edit'],
			},
		},
	},
	{
		displayName: 'Mask Frame Index',
		name: 'editingMaskFrameId',
		type: 'number',
		default: 0,
		description: 'Frame index for the uploaded mask. Defaults to 0 (first frame).',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_edit'],
			},
		},
	},
	{
		displayName: 'Mask Tracking Mode',
		name: 'editingMaskType',
		type: 'options',
		options: [
			{
				name: 'Tracking',
				value: 'tracking',
			},
			{
				name: 'Static',
				value: 'static',
			},
		],
		default: 'tracking',
		description: 'Choose how Aliyun Bailian tracks the masked region across frames',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_edit'],
			},
		},
	},
	{
		displayName: 'Mask Expand Ratio',
		name: 'editingExpandRatio',
		type: 'number',
		default: 0.05,
		typeOptions: {
			minValue: 0,
			maxValue: 1,
			step: 0.01,
		},
		description: 'Padding ratio around the mask to stabilise edges',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_edit'],
			},
		},
	},
	{
		displayName: 'First Clip URL',
		name: 'editingFirstClipUrl',
		type: 'string',
		default: '',
		description: 'Clip to extend. Provide OSS/HTTP URL or data URI.',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_extension'],
			},
		},
	},
	{
		displayName: 'Control Condition',
		name: 'editingControlCondition',
		type: 'options',
		options: [
			{
				name: 'Depth',
				value: 'depth',
			},
			{
				name: 'Pose',
				value: 'pose',
			},
			{
				name: 'Canny',
				value: 'canny',
			},
			{
				name: 'Sketch',
				value: 'sketch',
			},
		],
		default: 'depth',
		description: 'Conditioning signal for video repainting. Supports depth/pose/canny/sketch.',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_repainting'],
			},
		},
	},
	{
		displayName: 'Targets (Obj/Bg)',
		name: 'editingObjectOrBackground',
		type: 'multiOptions',
		options: [
			{
				name: 'Object Layer',
				value: 'obj',
			},
			{
				name: 'Background Layer',
				value: 'bg',
			},
		],
		default: [],
		description: 'Select which layers to edit when using layered templates',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
			},
		},
	},
	{
		displayName: 'Outpainting Top Scale',
		name: 'editingOutpaintingTopScale',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 2,
			step: 0.1,
		},
		description: 'Canvas expansion factor for the top edge (video_outpainting)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_outpainting'],
			},
		},
	},
	{
		displayName: 'Outpainting Bottom Scale',
		name: 'editingOutpaintingBottomScale',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 2,
			step: 0.1,
		},
		description: 'Canvas expansion factor for the bottom edge',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_outpainting'],
			},
		},
	},
	{
		displayName: 'Outpainting Left Scale',
		name: 'editingOutpaintingLeftScale',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 2,
			step: 0.1,
		},
		description: 'Canvas expansion factor for the left edge',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_outpainting'],
			},
		},
	},
	{
		displayName: 'Outpainting Right Scale',
		name: 'editingOutpaintingRightScale',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 2,
			step: 0.1,
		},
		description: 'Canvas expansion factor for the right edge',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoEditing'],
				editingFunction: ['video_outpainting'],
			},
		},
	},
	// {
	//   displayName: 'Input JSON Overrides',
	//   name: 'editingInputJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Inject raw keys into the input block (e.g., tracking configs)',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'videoEditing'
	//       ]
	//     }
	//   }
	// },
	// {
	//   displayName: 'Parameters JSON Overrides',
	//   name: 'editingParametersJson',
	//   type: 'json',
	//   default: {},
	//   description: 'Inject raw keys into the parameters block for advanced options',
	//   displayOptions: {
	//     show: {
	//       resource: [
	//         'video'
	//       ],
	//       operation: [
	//         'videoEditing'
	//       ]
	//     }
	//   }
	// },
	/*****************emojiVideo*****************/
	{
		displayName: 'Portrait Image URL',
		name: 'emojiImageUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/avatar.png',
		description:
			'Public URL of the portrait image used for emoji animation (requires Emoji detection first) | 用于生成表情包的视频人像图片地址(需先通过 Emoji 图像检测)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['emojiVideo'],
			},
		},
	},
	{
		displayName: 'Emoji Template ID',
		name: 'emojiDrivenId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'emoji_zz_heart_love_1',
		description:
			'Template driven_id as documented in the official list. Reference: https://help.aliyun.com/zh/model-studio/emoji-api. | 表情模板 driven_id,可在官方模板列表查询,参阅文档 https://help.aliyun.com/zh/model-studio/emoji-api。',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['emojiVideo'],
			},
		},
	},
	{
		displayName: 'Detection Ratio',
		name: 'emojiDetectionRatio',
		type: 'string',
		default: '1:1',
		description:
			'Ratio parameter forwarded to the Emoji detection API. Only 1:1 is supported at the moment | 传递给 Emoji 图像检测的 ratio 参数,目前仅支持 1:1',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['emojiVideo'],
			},
		},
	},
	{
		displayName: 'Advanced Options',
		name: 'emojiAdvancedOptions',
		type: 'collection',
		default: {},
		placeholder: 'Advanced Options | 高级选项',
		options: [
			{
				displayName: 'Face Bounding Box Override (JSON Array)',
				name: 'faceBBoxOverride',
				type: 'string',
				default: '',
				typeOptions: {
					alwaysOpenEditWindow: true,
				},
				description:
					'Optional override for the detected face bounding box, formatted as [x1, y1, x2, y2] | 可选,用 [x1, y1, x2, y2] 覆盖检测到的人脸框',
			},
			{
				displayName: 'Expression Bounding Box Override (JSON Array)',
				name: 'extBBoxOverride',
				type: 'string',
				default: '',
				typeOptions: {
					alwaysOpenEditWindow: true,
				},
				description:
					'Optional override for the detected expression region, formatted as [x1, y1, x2, y2] | 可选,用 [x1, y1, x2, y2] 覆盖检测到的表情区域',
			},
			{
				displayName: 'Include Detection Debug Output',
				name: 'includeDetectionDebug',
				type: 'boolean',
				default: false,
				description:
					'Whether to include the detection request payload and raw response for debugging | 是否在输出中包含检测请求与原始响应,便于排查问题',
			},
		],
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['emojiVideo'],
			},
		},
	},
	{
		displayName: 'Model',
		name: 'videoRetalkModel',
		type: 'options',
		options: VIDEO_RETALK_MODEL_OPTIONS,
		default: 'videoretalk',
		required: true,
		description: 'Select the VideoRetalk model to use | 选择要使用的 VideoRetalk 口型复刻模型',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoRetalk'],
			},
		},
	},
	{
		displayName: 'Source Video URL',
		name: 'videoRetalkVideoUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/source.mp4',
		description:
			'Provide the source video URL (mp4/avi/mov ≤ 300 MB, duration ≤ 20 seconds) | 输入待替换口型的视频公网地址(mp4/avi/mov ≤ 300 MB,时长 ≤ 20 秒)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoRetalk'],
			},
		},
	},
	{
		displayName: 'Source Audio URL',
		name: 'videoRetalkAudioUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/source.wav',
		description:
			'Provide the speech audio URL (wav/mp3/aac ≤ 30 MB, duration ≤ 20 seconds) | 输入驱动口型的音频公网地址(wav/mp3/aac ≤ 30 MB,时长 ≤ 20 秒)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoRetalk'],
			},
		},
	},
	{
		displayName: 'Reference Image URL',
		name: 'videoRetalkRefImageUrl',
		type: 'string',
		default: '',
		placeholder: 'https://example.com/reference.jpg',
		description:
			'Optional face reference image URL to lock onto a specific person | 可选的人物参考图 URL,用于锁定目标人脸',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoRetalk'],
			},
		},
	},
	{
		displayName: 'Animate Move Model',
		name: 'animateMoveModel',
		type: 'string',
		default: DEFAULT_ANIMATE_MOVE_MODEL,
		required: true,
		description:
			'Animate Move model identifier. Defaults to wan2.2-animate-move | Animate Move 模型 ID,默认 wan2.2-animate-move',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMove'],
			},
		},
	},
	{
		displayName: 'Portrait Image URL',
		name: 'animateMoveImageUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/portrait.png',
		description:
			'Provide the portrait image URL to be animated (JPG/PNG ≥ 512×512) | 提供待动画化的人像图片地址(JPG/PNG ≥ 512×512)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMove'],
			},
		},
	},
	{
		displayName: 'Driver Video URL',
		name: 'animateMoveVideoUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/motion.mp4',
		description:
			'Motion reference video URL (mp4/mov ≤ 300 MB, duration ≤ 20 seconds) | 动作驱动视频地址(mp4/mov ≤ 300 MB,时长 ≤ 20 秒)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMove'],
			},
		},
	},
	{
		displayName: 'Mode',
		name: 'animateMoveMode',
		type: 'options',
		options: ANIMATE_MOVE_MODE_OPTIONS,
		default: 'wan-std',
		description:
			'Choose the generation mode (standard is faster, professional prioritises quality) | 选择生成模式：标准模式速度更快,专业模式画质更佳',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMove'],
			},
		},
	},
	{
		displayName: 'Check Portrait Image Quality',
		name: 'animateMoveCheckImage',
		type: 'boolean',
		default: true,
		description:
			'Whether to run server-side portrait quality checks before submission | 提交前是否执行服务端人像质量检测',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMove'],
			},
		},
	},
	{
		displayName: 'Animate Mix Model',
		name: 'animateMixModel',
		type: 'string',
		default: DEFAULT_ANIMATE_MIX_MODEL,
		required: true,
		description:
			'Animate Mix model identifier. Defaults to wan2.2-animate-mix | Animate Mix 模型 ID,默认 wan2.2-animate-mix',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMix'],
			},
		},
	},
	{
		displayName: 'Background Video URL',
		name: 'animateMixVideoUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/background.mp4',
		description:
			'Provide the background video URL (mp4/mov ≤ 300 MB, duration ≤ 20 seconds) | 输入需要换人的原始视频公网地址(mp4/mov ≤ 300 MB,时长 ≤ 20 秒)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMix'],
			},
		},
	},
	{
		displayName: 'Portrait Image URL',
		name: 'animateMixImageUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/portrait.png',
		description:
			'Provide the portrait image URL to blend into the video (JPG/PNG ≥ 512×512) | 提供替换人像的图片公网地址(JPG/PNG ≥ 512×512)',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMix'],
			},
		},
	},
	{
		displayName: 'Mode',
		name: 'animateMixMode',
		type: 'options',
		options: ANIMATE_MIX_MODE_OPTIONS,
		default: 'wan-std',
		description:
			'Choose the generation mode (standard prioritises speed, professional prioritises quality) | 选择生成模式：标准模式速度更快,专业模式画质更佳',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMix'],
			},
		},
	},
	{
		displayName: 'Check Portrait Image Quality',
		name: 'animateMixCheckImage',
		type: 'boolean',
		default: true,
		description:
			'Whether to run server-side portrait quality checks before submission | 提交前是否执行服务端人像质量检测',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoAnimateMix'],
			},
		},
	},
	{
		displayName: 'Extend Video Length',
		name: 'videoRetalkVideoExtension',
		type: 'boolean',
		default: false,
		description: 'Whether to extend the clip when the audio is longer than the source video.',
		displayOptions: {
			show: {
				resource: ['video'],
				operation: ['videoRetalk'],
			},
		},
	},
	{
		displayName: 'Wait for Task Completion',
		name: 'waitForTask',
		type: 'boolean',
		default: false,
		description:
			'Whether to poll the task endpoint until it succeeds or fails. Disable to return the task ID immediately.',
		displayOptions: {
			show: {
				resource: ['video'],
			},
		},
	},
	{
		displayName: 'Poll Interval (MS)',
		name: 'pollInterval',
		type: 'number',
		default: 2000,
		description: 'Delay between polling attempts while waiting for completion',
		typeOptions: {
			minValue: 500,
			maxValue: 10000,
		},
		displayOptions: {
			show: {
				resource: ['video', 'image'],
				waitForTask: [true],
			},
		},
	},
	{
		displayName: 'Max Wait (Seconds)',
		name: 'maxWaitSeconds',
		type: 'number',
		default: 600,
		description: 'Upper bound for polling before timing out',
		typeOptions: {
			minValue: 30,
			maxValue: 3600,
		},
		displayOptions: {
			show: {
				resource: ['video', 'image'],
				waitForTask: [true],
			},
		},
	},
];
