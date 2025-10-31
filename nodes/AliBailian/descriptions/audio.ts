import type { INodeProperties } from 'n8n-workflow';

import { AUDIO_MODEL_OPTIONS } from '../helpers/constants';

export const audioOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Text to Speech | 文本转语音',
				value: 'textToSpeech',
				action: 'Synthesize speech from text | 文本转语音',
				description: 'Convert plain text into synthesized speech audio | 将文本内容合成为语音音频',
			},
			{
				name: 'Recorded Speech Recognition | 录音文件识别',
				value: 'recordedTranscription',
				action: 'Transcribe recorded speech | 录音转写文本',
				description: 'Transcribe recorded speech to text using the Fun-ASR recognition service | 调用 Fun-ASR 将录音文件识别为文本',
			},
		],
		default: 'textToSpeech',
		displayOptions: {
			show: {
				resource: ['audio'],
			},
		},
	},
];

export const audioFields: INodeProperties[] = [
	{
		displayName: 'Model | 模型',
		name: 'audioModel',
		type: 'options',
		options: AUDIO_MODEL_OPTIONS,
		default: 'qwen3-tts-flash',
		required: true,
		description: 'Select the TTS model to use | 选择语音合成模型',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['textToSpeech'],
			},
		},
	},
	{
		displayName: 'Text | 文本',
		name: 'audioText',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Enter the text to synthesize (≤ 600 characters recommended) | 请输入需要合成的文本内容(建议不超过 600 字符)',
		typeOptions: {
			rows: 6,
		},
		description: 'Text to synthesize (max length depends on model limits) | 待合成的文本内容,长度受模型限制',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['textToSpeech'],
			},
		},
	},
	{
		displayName: 'Voice Name or ID | 音色名称或 ID',
		name: 'audioVoice',
		type: 'options',
		required: true,
		typeOptions: {
			loadOptionsDependsOn: ['audioModel'],
			loadOptionsMethod: 'getTtsVoices',
		},
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		hint: 'Select a voice, or provide a voice ID via an expression | 请选择语音音色,或通过表达式提供音色 ID',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['textToSpeech'],
			},
		},
	},
	{
		displayName: 'Language Name or ID | 语言名称或 ID',
		name: 'audioLanguage',
		type: 'options',
		required: true,
		typeOptions: {
			loadOptionsDependsOn: ['audioModel'],
			loadOptionsMethod: 'getTtsLanguages',
		},
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		hint: 'Select a target language, or provide a language ID via an expression | 选择目标语种,或通过表达式提供语言 ID',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['textToSpeech'],
			},
		},
	},
	{
		displayName: 'Model ID | 模型 ID',
		name: 'recognitionModel',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'fun-asr, fun-asr-mtl-2025-08-25, paraformer-v2, paraformer-mtl-v1',
		description:
			'Fun-ASR recorded-speech recognition model ID. Refer to the Fun-ASR documentation for the supported model list (e.g. fun-asr, fun-asr-mtl, paraformer-v2) | 填写 Fun-ASR 录音识别模型 ID,具体列表可参考官方文档,如 fun-asr、fun-asr-mtl、paraformer-v2',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['recordedTranscription'],
			},
		},
	},
	{
		displayName: 'Audio URLs | 音频地址列表',
		name: 'recognitionAudioUrls',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		default: '',
		placeholder: 'https://example.com/audio1.wav\nhttps://example.com/audio2.wav',
		description:
			'Provide one HTTP/HTTPS/OSS audio URL per line. The Fun-ASR REST API accepts remote URLs only (no direct binary upload) | 每行填写一个 HTTP/HTTPS/OSS 音频地址,Fun-ASR REST API 仅接受远程 URL(不支持直接上传二进制音频)',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['recordedTranscription'],
			},
		},
	},
	{
		displayName: 'Wait for Result | 等待识别完成',
		name: 'recognitionWaitForTask',
		type: 'boolean',
		default: true,
		description: 'Whether to poll the Fun-ASR task until completion | 是否轮询 Fun-ASR 任务直至完成',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['recordedTranscription'],
			},
		},
	},
	{
		displayName: 'Poll Interval (MS) | 轮询间隔 (毫秒)',
		name: 'recognitionPollInterval',
		type: 'number',
		typeOptions: {
			minValue: 500,
		},
		default: 2000,
		description: 'Polling interval for task status, in milliseconds | 轮询任务状态的时间间隔(毫秒)',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['recordedTranscription'],
				recognitionWaitForTask: [true],
			},
		},
	},
	{
		displayName: 'Max Wait (S) | 最长等待 (秒)',
		name: 'recognitionMaxWaitSeconds',
		type: 'number',
		typeOptions: {
			minValue: 1,
		},
		default: 600,
		description: 'Maximum allowed wait before timing out, in seconds | 等待任务完成的最长时间(秒)',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['recordedTranscription'],
				recognitionWaitForTask: [true],
			},
		},
	},
	{
		displayName: 'Endpoint Override | 自定义接口路径',
		name: 'recognitionEndpointOverride',
		type: 'string',
		default: '',
		placeholder: '/services/.../custom-path',
		description:
			'Optional: override the default Fun-ASR REST path. Leave empty to use /services/fun-asr-recorded/file-recognition | 可选：覆盖默认 Fun-ASR RESTful 路径,留空使用 /services/fun-asr-recorded/file-recognition',
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['recordedTranscription'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'recognitionOptions',
		type: 'collection',
		default: {},
		placeholder: 'Add Option | 添加选项',
		description: 'Configure language, punctuation, ITN, and other advanced parameters | 配置语言、标点、ITN 等高级参数',
		options: [
			{
				displayName: 'Channel IDs | 音轨索引',
				name: 'channelIds',
				type: 'string',
				default: '',
				placeholder: '0,1',
				description:
					'Optional: specify channel indices to transcribe. Separate multiple values with commas or line breaks | 可选：指定需要识别的音轨索引,多个索引用逗号或换行分隔',
			},
			{
				displayName: 'Custom Parameters (JSON) | 自定义 Parameters(JSON)',
				name: 'parametersJson',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				placeholder: '{"enable_timestamp":true}',
				description:
					'Optional: provide raw parameters JSON. The object will be merged with the options above | 可选：提供原始 parameters JSON,将与上述选项合并',
			},
			{
				displayName: 'Enable Diarization | 启用说话人分离',
				name: 'diarizationEnabled',
				type: 'boolean',
				default: false,
				description: 'Whether to enable automatic speaker diarization | 是否启用自动说话人分离(speaker diarization)',
			},
			{
				displayName: 'Input Overrides (JSON) | Input 覆盖(JSON)',
				name: 'inputOverridesJson',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				placeholder: '{"segments":[...]}',
				description: 'Optional: append or override values in the input block using a JSON string | 可选：通过 JSON 字符串追加或覆盖 input 字段',
			},
			{
				displayName: 'Speaker Count | 说话人数',
				name: 'speakerCount',
				type: 'number',
				typeOptions: {
					minValue: 1,
				},
				default: 0,
				description:
					'Optional: provide an estimated number of speakers to improve diarization. Use 0 when unknown | 可选：提供预估的说话人数,0 表示未知,有助于提升分离效果',
			},
			{
				displayName: 'Special Word Filter | 敏感词过滤',
				name: 'specialWordFilter',
				type: 'string',
				default: '',
				description: 'Optional: configure sensitive-word filtering rules | 可选：设置敏感词过滤规则',
			},
			{
				displayName: 'Task ID | 任务 ID',
				name: 'taskId',
				type: 'string',
				default: '',
				placeholder: 'Leave empty for auto-generation',
				description:
					'Optional: explicitly set the task ID for this recognition request. Leave empty to auto-generate | 可选：为本次识别显式指定任务 ID,留空则自动生成',
			},
			{
				displayName: 'Vocabulary ID | 热词表 ID',
				name: 'vocabularyId',
				type: 'string',
				default: '',
				description: 'Optional: reference an existing vocabulary list to improve accuracy | 可选：引用已创建的热词表以提升识别准确率',
			},
		],
		displayOptions: {
			show: {
				resource: ['audio'],
				operation: ['recordedTranscription'],
			},
		},
	},
];
