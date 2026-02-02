import type { INodeProperties } from 'n8n-workflow';

import {
	IMAGE_REFERENCE_MODE_OPTIONS,
	IMAGE_TO_IMAGE_MODEL_OPTIONS,
	IMAGE_OUTPAINT_MODEL_OPTIONS,
	MULTIMODAL_IMAGE_EDIT_MODEL_OPTIONS,
	TEXT_TO_IMAGE_MODEL_OPTIONS,
	TEXT_TO_IMAGE_SIZE_SUGGESTIONS,
	TEXT_TO_IMAGE_STYLE_OPTIONS,
	TEXT_TO_IMAGE_MODELS_WITH_STYLE,
	TEXT_TO_IMAGE_MODELS_WITH_REFERENCE,
	WAN26_IMAGE_SIZE_SUGGESTIONS,
} from '../helpers/constants';

const WANX_IMAGE_EDIT_FUNCTION_OPTIONS = [
	{ name: 'Description Edit | 描述编辑', value: 'description_edit' },
	{ name: 'Description Edit with Mask | 遮罩描述编辑', value: 'description_edit_with_mask' },
	{ name: 'Stylization (Global) | 全局风格迁移', value: 'stylization_all' },
	{ name: 'Stylization (Local) | 局部风格迁移', value: 'stylization_local' },
	{ name: 'Canvas Expand | 画面扩展', value: 'expand' },
	{ name: 'Super Resolution | 超分辨率', value: 'super_resolution' },
	{ name: 'Doodle | 简笔涂鸦', value: 'doodle' },
	{ name: 'Colorization | 黑白上色', value: 'colorization' },
	{ name: 'Remove Watermark | 去水印', value: 'remove_watermark' },
	{ name: 'Cartoon Feature Control | 卡通特征控制', value: 'control_cartoon_feature' },
];

/**
 * 图片资源的操作列表
 * Supported operations for the Image resource.
 */

export const imageOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Text to Image | 文生图',
				value: 'textToImage',
				action: 'Generate still images from prompts | 根据提示词生成图片',
				description:
					'Generate still images from text prompts, optionally combined with reference images | 根据文本提示词生成静态图片,可选添加参考图辅助',
			},
			{
				name: 'Image to Image (Wan) | 图生图(通义万相)',
				value: 'imageToImage',
				action: 'Transform images with Wan image editing | 使用万相图像编辑转换图片',
				description:
					'Upload reference images and transform them with Wan image-to-image editing | 上传参考图并结合提示词进行重绘或风格迁移',
			},
			{
				name: 'Wan 2.6 Image Generation & Edit | 万相 2.6 图像生成与编辑',
				value: 'wanImage26',
				action: 'Generate or edit images with Wan 2.6 | 使用万相 2.6 生成或编辑图片',
				description:
					'Use wan2.6-image for both text-only generation and image+text editing; supports optional interleaved output | 使用 wan2.6-image 同时支持纯文生图与图文编辑,并可选输出图文混排结果',
			},
			{
				name: 'Qwen Image Edit | 多模态编辑(Qwen)',
				value: 'multimodalEdit',
				action: 'Edit images with Qwen multimodal instructions | 使用千问多模态指令编辑图片',
				description:
					'Combine multiple images and text instructions for fine-grained Qwen image editing | 支持多图输入与文本指令,实现精细化的 Qwen 图像编辑',
			},
			{
				name: 'Image Outpainting | 画面外扩',
				value: 'imageOutpainting',
				action: 'Extend an image canvas with outpainting | 通过外扩延展画布',
				description:
					'Extend the canvas by scaling X/Y or specifying a new aspect ratio | 通过调节 X/Y 缩放或指定新的宽高比扩展画面',
			},
		],
		default: 'textToImage',
		displayOptions: {
			show: {
				resource: ['image'],
			},
		},
	},
];

/**
 * 图片资源参数字段
 * Field definitions for text-to-image generation.
 */
export const imageFields: INodeProperties[] = [
	{
		displayName: 'Model | 模型',
		name: 'wanImage26Model',
		type: 'options',
		options: [
			{
				name: 'Wan 2.6 Image (Generation & Edit) · 万相 2.6 图像生成与编辑',
				value: 'wan2.6-image',
			},
		],
		default: 'wan2.6-image',
		required: true,
		description: 'Select the wan2.6-image model | 选择万相 2.6 图像生成与编辑模型',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
			},
		},
	},
	{
		displayName: 'Instruction | 指令',
		name: 'wanImage26Instruction',
		type: 'string',
		required: true,
		default: 'Generate a cinematic portrait with soft lighting | 生成一张电影感的人像照片,柔和光线',
		typeOptions: {
			rows: 6,
		},
		description:
			'Text instruction for generation/editing; include what to keep and what to change | 生成/编辑指令,建议描述保留与修改点',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
			},
		},
	},
	{
		displayName: 'Input Images | 输入图片 URL 列表',
		name: 'wanImage26Images',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 6,
		},
		placeholder:
			'One URL per line, e.g. https://.../image.png | 每行一个 URL,例如 https://.../image.png',
		description:
			'Optional images for editing or reference. Constraints depend on Interleaved Output | 可选输入图片用于编辑/参考,数量限制与“图文混排输出”开关相关',
		hint: 'enable_interleave=true: 0~1 images; enable_interleave=false: 1~4 images | 图文混排输出=是: 0~1 张; 否: 1~4 张',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
			},
		},
	},
	{
		displayName: 'Interleaved Output | 图文混排输出',
		name: 'wanImage26EnableInterleave',
		type: 'boolean',
		default: false,
		description:
			'When enabled, the result may include mixed text+images content blocks | 启用后输出可能包含图文混排内容块 false：默认值，表示图像编辑模式（支持多图输入及主体一致性生成），true ：表示启用图文混排输出模式（仅支持传入一张图像或不传图像）或进行纯文本生成图像（文生图）。',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
			},
		},
	},
	{
		displayName: 'Max Images | 最大生成图片数',
		name: 'wanImage26MaxImages',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 4,
			numberPrecision: 0,
		},
		description:
			'Used when Interleaved Output is enabled (max_images) | 仅在启用图文混排输出时使用(max_images)',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
				wanImage26EnableInterleave: [true],
			},
		},
	},
	{
		displayName: 'Image Count | 图片数量',
		name: 'wanImage26Count',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 4,
		},
		description: 'Number of images to generate (n) | 生成图片数量(n)',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
				wanImage26EnableInterleave: [false],
			},
		},
	},
	{
		displayName: 'Negative Prompt | 反向提示词',
		name: 'wanImage26NegativePrompt',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 4,
		},
		description: 'Optional negative prompt | 可选,描述需要避免的元素',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
			},
		},
	},
	{
		displayName: 'Resolution Name or ID | 分辨率名称或 ID',
		name: 'wanImage26Size',
		type: 'options',
		options: WAN26_IMAGE_SIZE_SUGGESTIONS,
		default: '1280*1280',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a> | 可在列表中选择,或通过表达式指定分辨率',
		hint: 'Format: width*height. Pixels must be within [768*768, 1280*1280]; ratio within [1:4, 4:1] | 格式为 宽*高,像素总数在 [768*768, 1280*1280] 且宽高比在 [1:4, 4:1]',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'wanImage26AdvancedOptions',
		type: 'collection',
		placeholder: 'Add option | 添加选项',
		default: {},
		options: [
			{
				displayName: 'Prompt Extend | 智能加词',
				name: 'wanImage26PromptExtend',
				type: 'boolean',
				default: true,
				description: 'Whether to enable prompt_extend | 是否启用智能加词(prompt_extend)',
			},
			{
				displayName: 'Watermark | 水印',
				name: 'wanImage26Watermark',
				type: 'boolean',
				default: false,
				description: 'Whether to overlay the “AI生成” watermark | 是否在右下角添加“AI生成”水印',
			},
			{
				displayName: 'Seed | 随机种子',
				name: 'wanImage26Seed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
					showRandomValueButton: true,
				},
				description: 'Optional seed to improve reproducibility | 固定随机种子以提升复现性',
			},
			{
				displayName: 'Seed Randomize | 随机生成种子',
				name: 'wanImage26RandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入的种子并在运行时随机生成',
			},
		],
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['wanImage26'],
			},
		},
	},
	{
		displayName: 'Model | 模型',
		name: 'imageModel',
		type: 'options',
		options: TEXT_TO_IMAGE_MODEL_OPTIONS,
		default: 'wan2.5-t2i-preview',
		required: true,
		description: 'Select the text-to-image model variant | 选择调用的文生图模型版本',
	displayOptions: {
		show: {
			resource: ['image'],
			operation: ['textToImage'],
		},
	},
},
	{
		displayName: 'Image Count | 图片数量',
		name: 'imageCountZImage',
		type: 'options',
		options: [{ name: '1', value: 1 }],
		default: 1,
		required: true,
		description:
			'Z-Image Turbo currently supports generating one image per request | Z-Image Turbo 当前每次请求仅返回 1 张图片',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
				imageModel: ['z-image-turbo'],
			},
		},
	},
	{
		displayName: 'Prompt | 文本提示词',
		name: 'imagePrompt',
		type: 'string',
		required: true,
		default: 'A cute orange cat basking in sunlight by the window | 一只可爱的橘猫坐在窗边沐浴阳光',
		placeholder: 'Describe the scene or subject you expect | 描述期望生成的场景或主体',
		typeOptions: {
			rows: 6,
		},
		description: 'Primary text prompt describing the scene to generate | 描述要生成画面的主要提示',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
			},
		},
	},
	{
		displayName: 'Model | 模型',
		name: 'imageEditModel',
		type: 'options',
		options: IMAGE_TO_IMAGE_MODEL_OPTIONS,
		default: 'wan2.5-i2i-preview',
		required: true,
		description: 'Select the Wan image-to-image model | 选择通义万相图像编辑模型',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
			},
		},
	},
	{
		displayName: 'Prompt | 文本提示词',
		name: 'imageEditPrompt',
		type: 'string',
		default: 'Describe how the reference image should be transformed | 将画面改为夕阳下的温暖色调',
		placeholder: 'Describe how the reference image should be transformed | 描述需要如何变换参考图',
		typeOptions: {
			rows: 5,
		},
		description:
			'Text instruction describing how to transform the input image | 描述目标效果的文本指令',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
			},
		},
	},
	{
		displayName: 'Input Images | 图像 URL 列表',
		name: 'imageEditImages',
		type: 'string',
		default: '',
		required: true,
		typeOptions: {
			rows: 6,
		},
		placeholder:
			'One URL per line, e.g. https://.../image.png | 每行一个 URL,例如 https://.../image.png',
		description:
			'Provide one to three image URLs (one per line) | 至少提供一张参考图,最多 3 张,可按顺序填写多张用于风格或结构参考',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wan2.5-i2i-preview'],
			},
		},
	},
	{
		displayName: 'Function | 功能',
		name: 'imageEditFunction',
		type: 'options',
		options: WANX_IMAGE_EDIT_FUNCTION_OPTIONS,
		default: 'description_edit',
		description: 'Select the WanX image edit function to invoke | 选择 WanX 通用图像编辑模式',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Base Image URL | 基础图 URL',
		name: 'imageEditBaseImageUrl',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'https://example.com/base.png',
		description: 'Base image URL required by WanX image edit | 需编辑的原始图像 URL',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Mask Image URL | 遮罩图 URL',
		name: 'imageEditMaskImageUrl',
		type: 'string',
		default: '',
		description:
			'Optional mask image URL for mask-based edits | 可选遮罩图 URL,搭配 *_with_mask 功能使用',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Negative Prompt | 反向提示词',
		name: 'imageEditNegativePrompt',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 4,
		},
		description: 'Optional negative prompt for image editing | 可选,描述需要避免的元素',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wan2.5-i2i-preview'],
			},
		},
	},
	{
		displayName: 'Resolution | 分辨率',
		name: 'imageEditSize',
		type: 'options',
		options: TEXT_TO_IMAGE_SIZE_SUGGESTIONS,
		default: '1280*1280',
		description: 'Target resolution (width*height) | 输出分辨率,支持表达式自定义宽*高',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wan2.5-i2i-preview'],
			},
		},
	},
	{
		displayName: 'Image Count | 图片数量',
		name: 'imageEditCount',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 4,
		},
		description: 'Number of edited images to return | 生成图像的数量',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wan2.5-i2i-preview', 'wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'imageEditAdvancedOptions',
		type: 'collection',
		placeholder: 'Add option | 添加选项',
		default: {},
		options: [
			{
				displayName: 'Prompt Extend | 智能加词',
				name: 'imageEditPromptExtend',
				type: 'boolean',
				default: true,
				description:
					'Whether to enable prompt_extend for editing | 是否启用智能加词(prompt_extend)',
			},
			{
				displayName: 'Seed | 随机种子',
				name: 'imageEditSeed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
					showRandomValueButton: true,
				},
				description: 'Optional seed for reproducibility | 固定随机种子有助于复现结果',
			},
			{
				displayName: 'Randomize Seed | 随机生成种子',
				name: 'imageEditRandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入的种子并在运行时随机生成',
			},
			{
				displayName: 'Watermark | 水印',
				name: 'imageEditWatermark',
				type: 'boolean',
				default: false,
				description: 'Whether to overlay the “AI生成” watermark | 是否在右下角添加“AI生成”水印',
			},
		],
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wan2.5-i2i-preview'],
			},
		},
	},
	{
		displayName: 'Model | 模型',
		name: 'imageOutpaintModel',
		type: 'options',
		options: IMAGE_OUTPAINT_MODEL_OPTIONS,
		default: 'image-out-painting',
		required: true,
		description: 'Select the image outpainting model | 选择画面扩展模型',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Image URL | 原始图 URL',
		name: 'imageOutpaintImageUrl',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'https://example.com/input.png',
		description: 'Image URL to extend | 需扩展的原始图片地址',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Output Ratio | 输出宽高比',
		name: 'imageOutpaintOutputRatio',
		type: 'string',
		default: '',
		placeholder: 'e.g. 4:3 | 例如 4:3',
		description: 'Output ratio such as 4:3 | 按宽高比扩展画面(设置后忽略 X/Y Scale)',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'X Scale | 横向扩展',
		name: 'imageOutpaintXScale',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			numberPrecision: 2,
		},
		description:
			'Horizontal scale factor when no ratio is provided | 按比例扩展宽度(未设置输出宽高比时生效)',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Y Scale | 纵向扩展',
		name: 'imageOutpaintYScale',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			numberPrecision: 2,
		},
		description:
			'Vertical scale factor when no ratio is provided | 按比例扩展高度(未设置输出宽高比时生效)',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Left Offset | 左侧填充',
		name: 'imageOutpaintLeftOffset',
		type: 'number',
		default: 0,
		description: 'Left offset pixels for padding | 向左额外填充的像素数量',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Right Offset | 右侧填充',
		name: 'imageOutpaintRightOffset',
		type: 'number',
		default: 0,
		description: 'Right offset pixels for padding | 向右额外填充的像素数量',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Top Offset | 上侧填充',
		name: 'imageOutpaintTopOffset',
		type: 'number',
		default: 0,
		description: 'Top offset pixels for padding | 向上额外填充的像素数量',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Bottom Offset | 下侧填充',
		name: 'imageOutpaintBottomOffset',
		type: 'number',
		default: 0,
		description: 'Bottom offset pixels for padding | 向下额外填充的像素数量',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Angle | 旋转角度',
		name: 'imageOutpaintAngle',
		type: 'number',
		default: 0,
		typeOptions: {
			numberPrecision: 1,
		},
		description: 'Rotation angle before outpainting | 扩展前旋转图像的角度',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Best Quality | 优先质量',
		name: 'imageOutpaintBestQuality',
		type: 'boolean',
		default: false,
		description:
			'Whether to enable best_quality so outpainting prioritises quality over speed | 是否启用 best_quality 以优先质量',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Limit Image Size | 限制输出尺寸',
		name: 'imageOutpaintLimitImageSize',
		type: 'boolean',
		default: true,
		description:
			'Whether to limit the output image size after outpainting | 是否在外扩后限制输出尺寸',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Add Watermark | 添加水印',
		name: 'imageOutpaintAddWatermark',
		type: 'boolean',
		default: false,
		description: 'Whether to add the “AI生成” watermark | 是否添加“AI生成”水印',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageOutpainting'],
			},
		},
	},
	{
		displayName: 'Upscale Factor | 超分倍率',
		name: 'imageEditUpscaleFactor',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			numberPrecision: 0,
		},
		description: 'Upscale factor for super_resolution function | WanX 超分功能使用的倍率',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Left Scale | 左向扩展比例',
		name: 'imageEditLeftScale',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			numberPrecision: 2,
		},
		description: 'Left scale for expand function | 用于扩展功能时的左侧扩展比例',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Right Scale | 右向扩展比例',
		name: 'imageEditRightScale',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			numberPrecision: 2,
		},
		description: 'Right scale for expand function | 用于扩展功能时的右侧扩展比例',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Top Scale | 上向扩展比例',
		name: 'imageEditTopScale',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			numberPrecision: 2,
		},
		description: 'Top scale for expand function | 用于扩展功能时的上侧扩展比例',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Bottom Scale | 下向扩展比例',
		name: 'imageEditBottomScale',
		type: 'number',
		default: 0,
		typeOptions: {
			minValue: 0,
			numberPrecision: 2,
		},
		description: 'Bottom scale for expand function | 用于扩展功能时的下侧扩展比例',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Best Quality | 优先质量',
		name: 'imageEditBestQuality',
		type: 'boolean',
		default: false,
		description:
			'Whether to enable best_quality so WanX prioritises quality over speed | 是否启用 best_quality 以优先质量',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Limit Image Size | 限制输出尺寸',
		name: 'imageEditLimitImageSize',
		type: 'boolean',
		default: true,
		description:
			'Whether to limit the output image size when using WanX image edit | 是否限制 WanX 图像编辑的输出尺寸',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['imageToImage'],
				imageEditModel: ['wanx2.1-imageedit'],
			},
		},
	},
	{
		displayName: 'Model | 模型',
		name: 'imageEditQwenModel',
		type: 'options',
		options: MULTIMODAL_IMAGE_EDIT_MODEL_OPTIONS,
		default: 'qwen-image-edit',
		required: true,
		description: 'Select the Qwen image edit model | 选择通义千问图像编辑模型',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['multimodalEdit'],
			},
		},
	},
	{
		displayName: 'Instruction | 编辑指令',
		name: 'imageEditQwenInstruction',
		type: 'string',
		required: true,
		default: 'Describe the edit you expect | 请让照片中的人物面带微笑,并保持背景不变',
		placeholder: 'Describe the edit you expect | 描述希望的编辑效果',
		typeOptions: {
			rows: 5,
		},
		description: 'Text instruction for the edit | 用于指导模型如何修改图像',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['multimodalEdit'],
			},
		},
	},
	{
		displayName: 'Input Images | 图像 URL 列表',
		name: 'imageEditQwenImages',
		type: 'string',
		default: '',
		required: true,
		typeOptions: {
			rows: 6,
		},
		placeholder:
			'One URL per line matching the image order in messages | 每行一个 URL,顺序需与 messages 中的 image 一一对应',
		description:
			'Provide one or more images (one URL per line) | 至少提供一张图像,可按顺序添加多张参考图',
		hint: 'No more than two images. When using multiple references, keep the order consistent | 数组长度不超过 2,使用多图时需与输入顺序一致',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['multimodalEdit'],
			},
		},
	},
	{
		displayName: 'Negative Prompt | 反向提示词',
		name: 'imageEditQwenNegativePrompt',
		type: 'string',
		default: '',
		typeOptions: {
			rows: 4,
		},
		description: 'Optional negative prompt | 可选,描述需要避免的元素',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['multimodalEdit'],
			},
		},
	},
	{
		displayName: 'Image Count | 图片数量',
		name: 'imageEditQwenCount',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 6,
		},
		description:
			'Number of edited images to return (qwen-image-edit only supports 1) | 生成的编辑结果数量(qwen-image-edit 仅支持 1)',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['multimodalEdit'],
				imageEditQwenModel: ['qwen-image-edit-plus', 'qwen-image-edit-max'],
			},
		},
	},
	{
		displayName: 'Image Count | 图片数量',
		name: 'imageEditQwenCountFixed',
		type: 'notice',
		typeOptions: {
			notice: 'info',
		},
		default: '提示: qwen-image-edit 仅支持输出 1 张图片。',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['multimodalEdit'],
				imageEditQwenModel: ['qwen-image-edit'],
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'imageEditQwenAdvancedOptions',
		type: 'collection',
		placeholder: 'Add option | 添加选项',
		default: {},
		options: [
			{
				displayName: 'Prompt Extend | 智能加词',
				name: 'imageEditQwenPromptExtend',
				type: 'boolean',
				default: true,
				description:
					'Whether to enable prompt_extend for automatic prompt refinement | 是否启用模型智能加词',
			},
			{
				displayName: 'Seed | 随机种子',
				name: 'imageEditQwenSeed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
					showRandomValueButton: true,
				},
				description: 'Optional seed to improve reproducibility | 固定随机种子以提升复现性',
			},
			{
				displayName: 'Seed Randomize | 随机生成种子',
				name: 'imageEditQwenRandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入种子并在运行时随机生成',
			},
			{
				displayName: 'Watermark | 水印',
				name: 'imageEditQwenWatermark',
				type: 'boolean',
				default: false,
				description: 'Whether to overlay the “AI生成” watermark | 是否在右下角添加“AI生成”水印',
			},
		],
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['multimodalEdit'],
			},
		},
	},
	{
		displayName: 'Negative Prompt | 反向提示词',
		name: 'imageNegativePrompt',
		type: 'string',
		default: '',
		placeholder: 'blurry, low quality, distorted fingers | 低质量、模糊、畸形手指',
		typeOptions: {
			rows: 4,
		},
		description: 'Optional prompt describing what to avoid | 可选,用于描述需避免的元素',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
			},
		},
	},
	{
		displayName: 'Style | 风格',
		name: 'imageStyle',
		type: 'options',
		options: TEXT_TO_IMAGE_STYLE_OPTIONS,
		default: '<auto>',
		description:
			'Preset styling hints for the output | 控制输出风格,可保持自动或选择摄影、油画等预设',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
				imageModel: TEXT_TO_IMAGE_MODELS_WITH_STYLE,
			},
		},
	},
	{
		displayName: 'Resolution Name or ID | 分辨率名称或 ID',
		name: 'imageSize',
		type: 'options',
		options: [],
		typeOptions: {
			loadOptionsDependsOn: ['imageModel'],
			loadOptionsMethod: 'getTextToImageSizes',
		},
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a> | 可在列表中选择,或通过表达式指定分辨率 ID',
		hint: 'Use expressions to set width*height; constraints vary by model. For wan2.6-t2i see the notice below. | 可通过表达式自定义宽*高,不同模型限制不同; wan2.6-t2i 参考下方提示。',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
			},
		},
	},
	{
		displayName: 'Size Rules (wan2.6-t2i) | 尺寸规则(wan2.6-t2i)',
		name: 'imageSizeWan26Tip',
		type: 'notice',
		typeOptions: {
			notice: 'info',
		},
		default:
			'规则: 像素总数在 [768*768, 1440*1440],宽高比在 [1:4, 4:1],单边可大于 1440。示例: 768*2700。',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
				imageModel: ['wan2.6-t2i'],
			},
		},
	},
	{
		displayName: 'Image Count | 图片数量',
		name: 'imageCount',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 4,
		},
		description:
			'Number of images to generate (cost = unit price × count) | 生成的图片张数(费用=单价×数量)',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
			},
		},
	},
	{
		displayName: 'Reference Image URL | 参考图 URL',
		name: 'imageReferenceImage',
		type: 'string',
		default: '',
		placeholder: 'https://example.com/reference.png',
		description:
			'Optional reference image URL for repaint or style transfer | 可选,提供已上传的图片 URL 以进行重绘或风格迁移',
		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
				imageModel: TEXT_TO_IMAGE_MODELS_WITH_REFERENCE,
			},
		},
	},
	{
		displayName: 'Advanced Options | 高级选项',
		name: 'imageAdvancedOptions',
		type: 'collection',
		placeholder: 'Add option | 添加选项',
		default: {},
		options: [
			{
				displayName: 'Prompt Extend | 智能加词',
				name: 'imagePromptExtend',
				type: 'boolean',
				default: true,
				description:
					'Whether to enable prompt_extend for automatic prompt refinement | 是否启用模型智能加词',
			},
			{
				displayName: 'Reference Mode | 参考模式',
				name: 'imageReferenceMode',
				type: 'options',
				options: IMAGE_REFERENCE_MODE_OPTIONS,
				default: 'repaint',
				description:
					'Choose how the reference image is used | repaint 用于内容重绘；refonly 主要迁移风格',
				displayOptions: {
					show: {
						'/imageModel': TEXT_TO_IMAGE_MODELS_WITH_REFERENCE,
					},
				},
			},
			{
				displayName: 'Reference Strength | 参考权重',
				name: 'imageReferenceStrength',
				type: 'number',
				default: 0.7,
				typeOptions: {
					minValue: 0,
					maxValue: 1,
					numberPrecision: 2,
				},
				description:
					'Similarity weight between output and the reference image | 0~1,数值越大越贴近参考图',
				displayOptions: {
					show: {
						'/imageModel': TEXT_TO_IMAGE_MODELS_WITH_REFERENCE.filter(
							(model) => !['qwen-image', 'qwen-image-plus'].includes(model),
						),
					},
				},
			},
			{
				displayName: 'Seed | 随机种子',
				name: 'imageSeed',
				type: 'number',
				default: 0,
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
					showRandomValueButton: true,
				},
				description: 'Optional seed to improve reproducibility | 固定随机种子以提升复现性',
			},
			{
				displayName: 'Seed Randomize | 随机生成种子',
				name: 'imageRandomizeSeed',
				type: 'boolean',
				default: false,
				description:
					'Whether to ignore the seed input and generate a random value at runtime | 是否忽略输入种子并在运行时随机生成',
			},
			{
				displayName: 'Watermark | 水印',
				name: 'imageWatermark',
				type: 'boolean',
				default: false,
				description:
					'Whether to overlay the “AI生成” watermark in the bottom-right | 是否在右下角添加“AI生成”水印',
			},
		],

		displayOptions: {
			show: {
				resource: ['image'],
				operation: ['textToImage'],
			},
		},
	},
];
