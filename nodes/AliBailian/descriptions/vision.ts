import type { INodeProperties } from 'n8n-workflow';

import { VISION_MODEL_OPTIONS } from '../helpers/constants';

export const visionOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Vision Understanding | 视觉理解',
				value: 'visionUnderstand',
				action: 'Answer questions about images or videos | 根据图片或视频回答问题',
				description:
					'Use Qwen-VL models to answer questions from images or videos | 使用 Qwen-VL 视觉理解模型对图片或视频进行问答',
			},
		],
		default: 'visionUnderstand',
		displayOptions: {
			show: {
				resource: ['vision'],
			},
		},
	},
];

export const visionFields: INodeProperties[] = [
	{
		displayName: 'Model | 模型',
		name: 'visionModel',
		type: 'options',
		options: VISION_MODEL_OPTIONS,
		default: 'qwen3-vl-plus',
		required: true,
		description: 'Select a vision understanding model | 选择视觉理解模型',
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
			},
		},
	},
	{
		displayName: 'Media Type | 输入类型',
		name: 'visionMediaType',
		type: 'options',
		options: [
			{
				name: 'Image(s) | 图片',
				value: 'image',
			},
			{
				name: 'Video URL | 视频链接',
				value: 'videoUrl',
			},
			{
				name: 'Video Frames | 视频帧(图片列表)',
				value: 'videoFrames',
			},
			{
				name: 'Mixed (Image + Video) | 图+视频混合',
				value: 'mixed',
			},
		],
		default: 'image',
		description: 'Choose how to provide visual input | 选择视觉输入类型',
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
			},
		},
	},
	{
		displayName: 'Prompt | 提问',
		name: 'visionPrompt',
		type: 'string',
		required: true,
		typeOptions: {
			rows: 6,
		},
		default: 'Describe what you see in the image | 描述图片中的内容',
		description: 'Ask a question about the provided media | 对输入的媒体进行提问',
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
			},
		},
	},
	{
		displayName: 'Image URLs | 图片地址列表',
		name: 'visionImageUrls',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 4,
		},
		placeholder: 'https://example.com/image1.png\nhttps://example.com/image2.png',
		description:
			'Provide one HTTP/HTTPS/OSS image URL per line | 每行填写一个 HTTP/HTTPS/OSS 图片地址',
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
				visionMediaType: ['image', 'mixed'],
			},
		},
	},
	{
		displayName: 'Video URL | 视频链接',
		name: 'visionVideoUrl',
		type: 'string',
		default: '',
		placeholder: 'https://example.com/video.mp4',
		description: 'Provide a single video URL | 填写单个视频链接',
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
				visionMediaType: ['videoUrl', 'mixed'],
			},
		},
	},
	{
		displayName: 'Video Frames | 视频帧列表',
		name: 'visionVideoFrames',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 4,
		},
		placeholder: 'https://example.com/frame1.png\nhttps://example.com/frame2.png',
		description:
			'Provide image URLs as frames, one per line | 每行填写一个视频帧图片地址',
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
				visionMediaType: ['videoFrames', 'mixed'],
			},
		},
	},
	{
		displayName: 'FPS | 帧率',
		name: 'visionVideoFps',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			maxValue: 30,
			numberPrecision: 0,
		},
		description: 'Optional frames per second for video input | 视频输入的可选帧率',
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
				visionMediaType: ['videoUrl', 'videoFrames', 'mixed'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'visionAdvancedOptions',
		type: 'collection',
		placeholder: 'Add option | 添加选项',
		default: {},
		options: [
			{
				displayName: 'System Prompt | 系统提示词',
				name: 'systemPrompt',
				type: 'string',
				default: '',
				typeOptions: {
					rows: 4,
				},
				description: 'Optional system instruction for the model | 可选系统级指令',
			},
			{
				displayName: 'Max Tokens | 最大输出长度',
				name: 'maxTokens',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 8192,
					numberPrecision: 0,
				},
				description: 'Limit the maximum output tokens | 限制最大输出 token 数',
			},
			{
				displayName: 'Temperature | 温度',
				name: 'temperature',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2,
					numberPrecision: 2,
				},
				description: 'Control randomness of outputs | 控制输出随机性',
			},
			{
				displayName: 'Top P | 核采样',
				name: 'topP',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 1,
					numberPrecision: 2,
				},
				description: 'Nucleus sampling parameter | 核采样参数',
			},
		],
		displayOptions: {
			show: {
				resource: ['vision'],
				operation: ['visionUnderstand'],
			},
		},
	},
];
