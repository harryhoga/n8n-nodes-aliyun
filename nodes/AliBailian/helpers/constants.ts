export interface SizeOption {
	name: string;
	value: string;
}

export interface OptionItem {
	name: string;
	value: string;
	description?: string;
}

export const TEXT_TO_IMAGE_MODEL_OPTIONS: OptionItem[] = [
	{
		name: 'Wan 2.6 T2I · 文生图 2.6',
		value: 'wan2.6-t2i',
		description: '万相 2.6 文生图模型,支持更高的分辨率上限(宽高 768~1440,且为 32 的倍数)。',
	},
	{
		name: 'Z-Image Turbo · 通义-文生图-Z-Image',
		value: 'z-image-turbo',
		description: '轻量级文生图模型,快速生图,擅长中英文字渲染,支持多分辨率与宽高比。',
	},
	{
		name: 'Wan 2.5 T2I Preview · 文生图 Preview',
		value: 'wan2.5-t2i-preview',
		description: '高画质预览版,支持自适应长宽比和更高像素上限。',
	},
	{
		name: 'Wan 2.2 T2I Flash · 极速版',
		value: 'wan2.2-t2i-flash',
		description: '速度优先的快速生图模式,适合大批量生成。',
	},
	{
		name: 'Wan 2.2 T2I Plus · 专业版',
		value: 'wan2.2-t2i-plus',
		description: '稳定与画质平衡的通用模型版本。',
	},
	{
		name: 'WanX 2.1 T2I Turbo · 万相 2.1 极速',
		value: 'wanx2.1-t2i-turbo',
		description: '侧重速度的万相 2.1 版本,适合快速构图。',
	},
	{
		name: 'WanX 2.1 T2I Plus · 万相 2.1 专业',
		value: 'wanx2.1-t2i-plus',
		description: '更稳定的万相 2.1 版本,适合高质量输出。',
	},
	{
		name: 'WanX 2.0 T2I Turbo · 万相 2.0 极速',
		value: 'wanx2.0-t2i-turbo',
		description: '兼容性强的 2.0 极速模型,适合历史项目迁移。',
	},
	{
		name: 'WanX V1 · 通义万相-文生图V1',
		value: 'wanx-v1',
		description: '经典 V1 模型,支持参考图重绘与风格迁移。',
	},
	{
		name: 'Qwen-Image · 通义千问-文生图',
		value: 'qwen-image',
		description: '通义千问文生图基础模型,擅长复杂文本渲染。',
	},
	{
		name: 'Qwen-Image-Plus · 通义千问-文生图 Plus',
		value: 'qwen-image-plus',
		description: 'Qwen-Image 升级版,提供更高性价比和更稳定输出。',
	},
];

export const TEXT_TO_IMAGE_STYLE_OPTIONS: OptionItem[] = [
	{ name: 'Auto (<Auto>)', value: '<auto>' },
	{ name: 'Photography 摄影感', value: 'photography' },
	{ name: 'Portrait 人像写真', value: 'portrait' },
	{ name: '3D Cartoon 3D 卡通', value: '3d cartoon' },
	{ name: 'Anime 动画', value: 'anime' },
	{ name: 'Oil Painting 油画', value: 'oil painting' },
	{ name: 'Watercolor 水彩', value: 'watercolor' },
	{ name: 'Sketch 素描', value: 'sketch' },
	{ name: 'Chinese Painting 中国画', value: 'chinese painting' },
	{ name: 'Flat Illustration 扁平插画', value: 'flat illustration' },
];

export const TEXT_TO_IMAGE_SIZE_SUGGESTIONS: SizeOption[] = [
	{ name: '方图 · 1024×1024', value: '1024*1024' },
	{ name: '高清方图 · 1280×1280', value: '1280*1280' },
	{ name: '高清方图 · 1328×1328', value: '1328*1328' },
	{ name: '竖图 · 720×1280 (9:16)', value: '720*1280' },
	{ name: '竖图 · 768×1152 (2:3)', value: '768*1152' },
	{ name: '横图 · 1280×720 (16:9)', value: '1280*720' },
	{ name: '宽屏 · 1344×576 (21:9)', value: '1344*576' },
];

export const IMAGE_REFERENCE_MODE_OPTIONS: OptionItem[] = [
	{ name: 'Repaint · 基于内容重绘', value: 'repaint' },
	{ name: 'Refonly · 基于风格迁移', value: 'refonly' },
];

export const IMAGE_TO_IMAGE_MODEL_OPTIONS: OptionItem[] = [
	{
		name: 'Wan 2.5 I2I Preview · 图像重绘',
		value: 'wan2.5-i2i-preview',
		description: '万相 2.5 图像编辑模型,支持根据提示词重绘传入图片。',
	},
	{
		name: 'WanX 2.1 ImageEdit · 多功能编辑',
		value: 'wanx2.1-imageedit',
		description: '万相 2.1 通用图像编辑模型,支持描述编辑、涂鸦、超分等多种能力。',
	},
];

export const MULTIMODAL_IMAGE_EDIT_MODEL_OPTIONS: OptionItem[] = [
	{
		name: 'Qwen-Image-Edit · 通义千问图像编辑',
		value: 'qwen-image-edit',
		description: '支持多图输入与文本指令的精细图像编辑模型。',
	},
	{
		name: 'Qwen-Image-Edit-Plus · 通义千问图像编辑 Plus',
		value: 'qwen-image-edit-plus',
		description: '增强版图像编辑模型,支持更高质量和更稳定的多图编辑。',
	},
	{
		name: 'Qwen-Image-Edit-Max · 通义千问图像编辑 Max',
		value: 'qwen-image-edit-max',
		description: '旗舰版图像编辑模型,适合复杂指令和更高质量的多图编辑。',
	},
];

export const IMAGE_OUTPAINT_MODEL_OPTIONS: OptionItem[] = [
	{
		name: 'Image Out Painting · 画面外扩',
		value: 'image-out-painting',
		description: '通义万相图像外扩模型,支持按比例或宽高比扩展画面。',
	},
];

export const AUDIO_MODEL_OPTIONS: OptionItem[] = [
	{
		name: 'Qwen3-TTS Flash · 多语种语音合成',
		value: 'qwen3-tts-flash',
		description: '新版通义千问语音模型,支持 10 种语言及多方言音色。',
	},
	{
		name: 'Qwen-TTS · 基础语音合成',
		value: 'qwen-tts',
		description: '经典通义千问语音模型,仅支持中文与英文。',
	},
];

export const VISION_MODEL_OPTIONS: OptionItem[] = [
	{
		name: 'Qwen3-VL-Plus · 视觉理解 Plus',
		value: 'qwen3-vl-plus',
		description: '新一代视觉理解模型,适合图像/视频问答与复杂场景理解。',
	},
	{
		name: 'Qwen-VL-Max · 视觉理解 Max',
		value: 'qwen-vl-max',
		description: '更高精度的视觉理解模型,适合复杂场景分析。',
	},
	{
		name: 'Qwen-VL-Plus · 视觉理解 Plus',
		value: 'qwen-vl-plus',
		description: '稳定的视觉理解模型,适合日常图像/视频问答。',
	},
];

const MULTI_LANGUAGE_LABEL =
	'Chinese · English · French · German · Russian · Italian · Spanish · Portuguese · Japanese · Korean';

export const QWEN3_TTS_VOICE_OPTIONS: OptionItem[] = [
	{
		name: 'Cherry · 芊悦',
		value: 'Cherry',
		description: `Sunlit, friendly female voice. Languages: ${MULTI_LANGUAGE_LABEL}.阳光积极、亲切自然小姐姐。`,
	},
	{
		name: 'Ethan · 晨煦',
		value: 'Ethan',
		description: `Bright and warm male voice. Languages: ${MULTI_LANGUAGE_LABEL}.标准普通话,带部分北方口音。阳光、温暖、活力、朝气。`,
	},
	{
		name: 'Nofish · 不吃鱼',
		value: 'Nofish',
		description: `Storyteller style narrator. Languages: ${MULTI_LANGUAGE_LABEL}.不会翘舌音的设计师。`,
	},
	{
		name: 'Jennifer · 詹妮弗',
		value: 'Jennifer',
		description: `Brand-style female voice. Languages: ${MULTI_LANGUAGE_LABEL}.品牌级、电影质感般美语女声。`,
	},
	{
		name: 'Ryan · 甜茶',
		value: 'Ryan',
		description: `Energetic and realistic male voice. Languages: ${MULTI_LANGUAGE_LABEL}.节奏拉满,戏感炸裂,真实与张力共舞。`,
	},
	{
		name: 'Katerina · 卡特丽娜',
		value: 'Katerina',
		description: `Elegant female voice with rich texture. Languages: ${MULTI_LANGUAGE_LABEL}.御姐音色,韵律回味十足。`,
	},
	{
		name: 'Elias · 墨讲师',
		value: 'Elias',
		description: `Knowledgeable male lecturer style. Languages: ${MULTI_LANGUAGE_LABEL}.既保持学科严谨性,又通过叙事技巧将复杂知识转化为可消化的认知模块。`,
	},
	{
		name: 'Jada · 上海-阿珍',
		value: 'Jada',
		description:
			'Shanghai dialect friendly female. Languages: Chinese (Mandarin & Shanghainese), English, Japanese, Korean.风风火火的沪上阿姐。',
	},
	{
		name: 'Dylan · 北京-晓东',
		value: 'Dylan',
		description:
			'Northeast China accent, lively male tone. Languages: Chinese (Mandarin & Northeastern dialect), English.北京胡同里长大的少年',
	},
	{
		name: 'Sunny · 四川-晴儿',
		value: 'Sunny',
		description:
			'Sichuan accent male voice. Languages: Chinese (Mandarin & Sichuan dialect), English.甜到你心里的川妹子。',
	},
	{
		name: 'Li · 南京-老李',
		value: 'Li',
		description:
			'Nanjing accent gentle female. Languages: Chinese (Mandarin & Nanjing dialect), English.耐心的瑜伽老师',
	},
	{
		name: 'Marcus ·陕西-秦川',
		value: 'Marcus',
		description:
			'Shaanxi accent bold male. Languages: Chinese (Mandarin & Shaanxi dialect), English.面宽话短,心实声沉——老陕的味道。',
	},
	{
		name: 'Roy · 闽南-阿杰',
		value: 'Roy',
		description:
			'Tianjin accent talk-show style. Languages: Chinese (Mandarin & Tianjin dialect), English.诙谐直爽、市井活泼的台湾哥仔形象。',
	},
	{
		name: 'Peter · 天津-李彼得',
		value: 'Peter',
		description:
			'Cantonese accent professional male. Languages: Chinese (Mandarin & Cantonese), English.天津相声,专业捧人。',
	},
	{
		name: 'Rocky · 粤语-阿强',
		value: 'Rocky',
		description:
			'Beijing accent vigorous male. Languages: Chinese (Mandarin & Beijing dialect), English.幽默风趣的阿强,在线陪聊。',
	},
	{
		name: 'Kiki · 粤语-阿清',
		value: 'Kiki',
		description:
			'Southern Fujian accent young female. Languages: Chinese (Mandarin & Minnan dialect), English.甜美的港妹闺蜜。',
	},
	{
		name: 'Eric · 四川-程川',
		value: 'Eric',
		description:
			'Chongqing accent expressive male. Languages: Chinese (Mandarin & Chongqing dialect), English.一个跳脱市井的四川成都男子。',
	},
];

export const QWEN_TTS_VOICE_OPTIONS: OptionItem[] = [
	{
		name: 'Cherry · 芊悦',
		value: 'Cherry',
		description: 'Bright female voice. Languages: Chinese, English.',
	},
	{
		name: 'Serena · 语嫣',
		value: 'Serena',
		description: 'Soft female voice. Languages: Chinese, English.',
	},
	{
		name: 'Ethan · 晨煦',
		value: 'Ethan',
		description: 'Warm male voice. Languages: Chinese, English.',
	},
	{
		name: 'Chelsie · 千雪',
		value: 'Chelsie',
		description: 'Young female voice. Languages: Chinese, English.',
	},
];

export const AUDIO_MODEL_VOICE_OPTIONS: Record<string, OptionItem[]> = {
	'qwen3-tts-flash': QWEN3_TTS_VOICE_OPTIONS,
	'qwen-tts': QWEN_TTS_VOICE_OPTIONS,
};

const QWEN3_LANGUAGE_OPTIONS: OptionItem[] = [
	{ name: 'Chinese 中文', value: 'Chinese' },
	{ name: 'English 英语', value: 'English' },
	{ name: 'Français 法语', value: 'French' },
	{ name: 'Deutsch 德语', value: 'German' },
	{ name: 'Русский 俄语', value: 'Russian' },
	{ name: 'Italiano 意大利语', value: 'Italian' },
	{ name: 'Español 西班牙语', value: 'Spanish' },
	{ name: 'Português 葡萄牙语', value: 'Portuguese' },
	{ name: 'Japanese 日本語', value: 'Japanese' },
	{ name: 'Korean 한국어', value: 'Korean' },
];

const QWEN_TTS_LANGUAGE_OPTIONS: OptionItem[] = [
	{ name: 'Chinese 中文', value: 'Chinese' },
	{ name: 'English 英语', value: 'English' },
];

export const AUDIO_MODEL_LANGUAGE_OPTIONS: Record<string, OptionItem[]> = {
	'qwen3-tts-flash': QWEN3_LANGUAGE_OPTIONS,
	'qwen-tts': QWEN_TTS_LANGUAGE_OPTIONS,
};

export const DEFAULT_AUDIO_LANGUAGE = 'Chinese';

export const DEFAULT_EMOJI_VIDEO_MODEL = 'emoji-v1';
export const DEFAULT_EMOJI_DETECT_MODEL = 'emoji-detect-v1';
export const DEFAULT_EMOJI_DETECT_RATIO = '1:1';
export const EMOJI_TEMPLATE_ID_PLACEHOLDER = 'emoji_zz_heart_love_1';

export const VIDEO_RETALK_MODEL_OPTIONS: OptionItem[] = [
	{
		name: 'VideoRetalk 口型复刻',
		value: 'videoretalk',
		description:
			'Lip-sync replacement model that fuses the source video with the driving speech track. | 口型替换模型,可将驱动音频与源视频融合,生成同步口型。',
	},
];

export const DEFAULT_VIDEO_RETALK_MODEL = 'videoretalk';

export const DEFAULT_ANIMATE_MIX_MODEL = 'wan2.2-animate-mix';
export const DEFAULT_ANIMATE_MOVE_MODEL = 'wan2.2-animate-move';

export const ANIMATE_MIX_MODE_OPTIONS: OptionItem[] = [
	{
		name: 'Wan-Std Standard Mode | 标准模式',
		value: 'wan-std',
		description:
			'Balanced mode for most scenarios, trading off quality and generation speed. | 通用模式,兼顾画质与生成速度。',
	},
	{
		name: 'Wan-Pro Professional Mode | 专业模式',
		value: 'wan-pro',
		description:
			'Enhanced mode that prioritises detail and stylistic consistency. | 更注重细节与风格一致性的高质量模式。',
	},
];

export const ANIMATE_MOVE_MODE_OPTIONS: OptionItem[] = [
	{
		name: 'Wan-Std Standard Mode | 标准模式',
		value: 'wan-std',
		description:
			'Generates results quickly while maintaining balanced quality. | 生成速度更快,适合日常动作复刻。',
	},
	{
		name: 'Wan-Pro Professional Mode | 专业模式',
		value: 'wan-pro',
		description:
			'Produces higher fidelity outputs for production-ready motion transfer. | 注重细节的高质量模式,适合正式输出。',
	},
];

export const WAN26_T2I_SIZE_SUGGESTIONS: SizeOption[] = [
	{ name: '方图 · 1024x1024', value: '1024*1024' },
	{ name: '方图 · 1280x1280', value: '1280*1280' },
	{ name: '方图 · 1440x1440', value: '1440*1440' },
	{ name: '横图 · 1344x768 (16:9)', value: '1344*768' },
	{ name: '竖图 · 768x1344 (9:16)', value: '768*1344' },
	{ name: '横图 · 1152x864 (4:3)', value: '1152*864' },
	{ name: '竖图 · 864x1152 (3:4)', value: '864*1152' },
	{ name: '宽屏 · 1344x576 (21:9)', value: '1344*576' },
	{ name: '超宽竖图 · 576x1344 (9:21)', value: '576*1344' },
];

export const WAN26_IMAGE_SIZE_SUGGESTIONS: SizeOption[] = [
	{ name: '方图 · 1024x1024', value: '1024*1024' },
	{ name: '方图 · 1280x1280', value: '1280*1280' },
	{ name: '横图 · 1152x864 (4:3)', value: '1152*864' },
	{ name: '竖图 · 864x1152 (3:4)', value: '864*1152' },
	{ name: '横图 · 1344x768 (16:9)', value: '1344*768' },
	{ name: '竖图 · 768x1344 (9:16)', value: '768*1344' },
	{ name: '宽屏 · 1344x576 (21:9)', value: '1344*576' },
	{ name: '超宽竖图 · 576x1344 (9:21)', value: '576*1344' },
];

export const TEXT_TO_IMAGE_MODEL_SIZE_OPTIONS: Record<string, SizeOption[]> = {
	'wan2.6-t2i': WAN26_T2I_SIZE_SUGGESTIONS,
	'z-image-turbo': [
		{ name: '推荐 · 1024x1536 (2:3)', value: '1024*1536' },
		{ name: '1024P · 1024x1024 (1:1)', value: '1024*1024' },
		{ name: '1024P · 832x1248 (2:3)', value: '832*1248' },
		{ name: '1024P · 1248x832 (3:2)', value: '1248*832' },
		{ name: '1024P · 864x1152 (3:4)', value: '864*1152' },
		{ name: '1024P · 1152x864 (4:3)', value: '1152*864' },
		{ name: '1024P · 896x1152 (7:9)', value: '896*1152' },
		{ name: '1024P · 1152x896 (9:7)', value: '1152*896' },
		{ name: '1024P · 720x1280 (9:16)', value: '720*1280' },
		{ name: '1024P · 576x1344 (9:21)', value: '576*1344' },
		{ name: '1024P · 1280x720 (16:9)', value: '1280*720' },
		{ name: '1024P · 1344x576 (21:9)', value: '1344*576' },
		{ name: '1280P · 1280x1280 (1:1)', value: '1280*1280' },
		{ name: '1280P · 1536x1024 (3:2)', value: '1536*1024' },
		{ name: '1280P · 1104x1472 (3:4)', value: '1104*1472' },
		{ name: '1280P · 1472x1104 (4:3)', value: '1472*1104' },
		{ name: '1280P · 1120x1440 (7:9)', value: '1120*1440' },
		{ name: '1280P · 1440x1120 (9:7)', value: '1440*1120' },
		{ name: '1280P · 864x1536 (9:16)', value: '864*1536' },
		{ name: '1280P · 720x1680 (9:21)', value: '720*1680' },
		{ name: '1280P · 1536x864 (16:9)', value: '1536*864' },
		{ name: '1280P · 1680x720 (21:9)', value: '1680*720' },
		{ name: '1536P · 1536x1536 (1:1)', value: '1536*1536' },
		{ name: '1536P · 1248x1872 (2:3)', value: '1248*1872' },
		{ name: '1536P · 1872x1248 (3:2)', value: '1872*1248' },
		{ name: '1536P · 1296x1728 (3:4)', value: '1296*1728' },
		{ name: '1536P · 1728x1296 (4:3)', value: '1728*1296' },
		{ name: '1536P · 1344x1728 (7:9)', value: '1344*1728' },
		{ name: '1536P · 1728x1344 (9:7)', value: '1728*1344' },
		{ name: '1536P · 1152x2048 (9:16)', value: '1152*2048' },
		{ name: '1536P · 864x2016 (9:21)', value: '864*2016' },
		{ name: '1536P · 2048x1152 (16:9)', value: '2048*1152' },
		{ name: '1536P · 2016x864 (21:9)', value: '2016*864' },
	],
	'wan2.5-t2i-preview': [
		{ name: '方图 · 1280×1280', value: '1280*1280' },
		{ name: '方图 · 1440×1440', value: '1440*1440' },
		{ name: '横图 · 1280×720 (16:9)', value: '1280*720' },
		{ name: '竖图 · 720×1280 (9:16)', value: '720*1280' },
		{ name: '竖图 · 960×1280 (3:4)', value: '960*1280' },
		{ name: '横图 · 1280×960 (4:3)', value: '1280*960' },
	],
	'wan2.2-t2i-flash': [
		{ name: '方图 · 1024×1024', value: '1024*1024' },
		{ name: '方图 · 1280×1280', value: '1280*1280' },
		{ name: '竖图 · 720×1280 (9:16)', value: '720*1280' },
		{ name: '横图 · 1280×720 (16:9)', value: '1280*720' },
	],
	'wan2.2-t2i-plus': [
		{ name: '方图 · 1024×1024', value: '1024*1024' },
		{ name: '方图 · 1280×1280', value: '1280*1280' },
		{ name: '竖图 · 720×1280 (9:16)', value: '720*1280' },
		{ name: '横图 · 1280×720 (16:9)', value: '1280*720' },
	],
	'wanx2.1-t2i-turbo': [
		{ name: '方图 · 1024×1024', value: '1024*1024' },
		{ name: '方图 · 1280×1280', value: '1280*1280' },
		{ name: '竖图 · 768×1152 (2:3)', value: '768*1152' },
		{ name: '横图 · 1152×768 (3:2)', value: '1152*768' },
	],
	'wanx2.1-t2i-plus': [
		{ name: '方图 · 1024×1024', value: '1024*1024' },
		{ name: '方图 · 1280×1280', value: '1280*1280' },
		{ name: '竖图 · 768×1152 (2:3)', value: '768*1152' },
		{ name: '横图 · 1152×768 (3:2)', value: '1152*768' },
	],
	'wanx2.0-t2i-turbo': [
		{ name: '方图 · 1024×1024', value: '1024*1024' },
		{ name: '方图 · 1280×1280', value: '1280*1280' },
		{ name: '竖图 · 720×1280 (9:16)', value: '720*1280' },
		{ name: '横图 · 1280×720 (16:9)', value: '1280*720' },
	],
	'wanx-v1': [
		{ name: '方图 · 1024×1024', value: '1024*1024' },
		{ name: '方图 · 1280×1280', value: '1280*1280' },
		{ name: '竖图 · 768×1152 (2:3)', value: '768*1152' },
		{ name: '横图 · 1152×768 (3:2)', value: '1152*768' },
	],
	'qwen-image': [
		{ name: '横图 · 1664*928 (16:9)', value: '1664*928' },
		{ name: '横图 · 1472*1140 (4:3)', value: '1472*1140' },
		{ name: '方图 · 1328×1328', value: '1328*1328' },
		{ name: '竖图 · 1140*1472 (3:4)', value: '1140*1472' },
		{ name: '竖图 · 928*1664 (9:16)', value: '928*1664' },
	],
	'qwen-image-plus': [
		{ name: '横图 · 1664*928 (16:9)', value: '1664*928' },
		{ name: '横图 · 1472*1140 (4:3)', value: '1472*1140' },
		{ name: '方图 · 1328×1328', value: '1328*1328' },
		{ name: '竖图 · 1140*1472 (3:4)', value: '1140*1472' },
		{ name: '竖图 · 928*1664 (9:16)', value: '928*1664' },
	],
};

export const TEXT_TO_IMAGE_MODELS_WITH_STYLE = ['wanx-v1'];

export const TEXT_TO_IMAGE_MODELS_WITH_REFERENCE = [
	'wan2.5-t2i-preview',
	'wan2.2-t2i-flash',
	'wan2.2-t2i-plus',
	'wanx2.1-t2i-turbo',
	'wanx2.1-t2i-plus',
	'wanx2.0-t2i-turbo',
	'wanx-v1',
];

export const TEXT_TO_IMAGE_MODELS_WITH_COUNT = [
	'wan2.6-t2i',
	'wan2.5-t2i-preview',
	'wan2.2-t2i-flash',
	'wan2.2-t2i-plus',
	'wanx2.1-t2i-turbo',
	'wanx2.1-t2i-plus',
	'wanx2.0-t2i-turbo',
	'wanx-v1',
	'qwen-image',
	'qwen-image-plus',
];

export interface SeedRange {
	min: number;
	max: number;
}

export const DEFAULT_SEED_RANGE: SeedRange = { min: 0, max: 2147483647 };

export const MIN_NON_ZERO_SEED = 1;

export const TEXT_TO_IMAGE_SEED_RANGE: Record<string, SeedRange> = {
	'wan2.6-t2i': DEFAULT_SEED_RANGE,
	'z-image-turbo': DEFAULT_SEED_RANGE,
	'wan2.5-t2i-preview': DEFAULT_SEED_RANGE,
	'wan2.2-t2i-flash': DEFAULT_SEED_RANGE,
	'wan2.2-t2i-plus': DEFAULT_SEED_RANGE,
	'wanx2.1-t2i-turbo': DEFAULT_SEED_RANGE,
	'wanx2.1-t2i-plus': DEFAULT_SEED_RANGE,
	'wanx2.0-t2i-turbo': DEFAULT_SEED_RANGE,
	'wanx-v1': DEFAULT_SEED_RANGE,
	'qwen-image': DEFAULT_SEED_RANGE,
	'qwen-image-plus': DEFAULT_SEED_RANGE,
};

export const IMAGE_EDIT_SEED_RANGE: Record<string, SeedRange> = {
	'wan2.5-i2i-preview': DEFAULT_SEED_RANGE,
	'wanx2.1-imageedit': DEFAULT_SEED_RANGE,
	'qwen-image-edit': DEFAULT_SEED_RANGE,
	'qwen-image-edit-plus': DEFAULT_SEED_RANGE,
	'qwen-image-edit-max': DEFAULT_SEED_RANGE,
};
export interface DurationOption {
	name: string;
	value: number;
}

const WAN26_VIDEO_SIZE_OPTIONS: SizeOption[] = [
	{ name: '720P · 1280x720 (16:9)', value: '1280*720' },
	{ name: '720P · 720x1280 (9:16)', value: '720*1280' },
	{ name: '720P · 960x960 (1:1)', value: '960*960' },
	{ name: '720P · 1088x832 (4:3)', value: '1088*832' },
	{ name: '720P · 832x1088 (3:4)', value: '832*1088' },
	{ name: '1080P · 1920x1080 (16:9)', value: '1920*1080' },
	{ name: '1080P · 1080x1920 (9:16)', value: '1080*1920' },
	{ name: '1080P · 1440x1440 (1:1)', value: '1440*1440' },
	{ name: '1080P · 1632x1248 (4:3)', value: '1632*1248' },
	{ name: '1080P · 1248x1632 (3:4)', value: '1248*1632' },
];

export const TEXT_TO_VIDEO_SIZE_OPTIONS: Record<string, SizeOption[]> = {
	'wan2.6-t2v': WAN26_VIDEO_SIZE_OPTIONS,
	'wan2.6-r2v': WAN26_VIDEO_SIZE_OPTIONS,
	'wan2.5-t2v-preview': [
		{ name: '480P · 832×480 (16:9)', value: '832*480' },
		{ name: '480P · 480×832 (9:16)', value: '480*832' },
		{ name: '480P · 624×624 (1:1)', value: '624*624' },
		{ name: '720P · 1280×720 (16:9)', value: '1280*720' },
		{ name: '720P · 720×1280 (9:16)', value: '720*1280' },
		{ name: '720P · 960×960 (1:1)', value: '960*960' },
		{ name: '720P · 1088×832 (4:3)', value: '1088*832' },
		{ name: '720P · 832×1088 (3:4)', value: '832*1088' },
		{ name: '1080P · 1920×1080 (16:9)', value: '1920*1080' },
		{ name: '1080P · 1080×1920 (9:16)', value: '1080*1920' },
		{ name: '1080P · 1440×1440 (1:1)', value: '1440*1440' },
		{ name: '1080P · 1632×1248 (4:3)', value: '1632*1248' },
		{ name: '1080P · 1248×1632 (3:4)', value: '1248*1632' },
	],
	'wan2.2-t2v-plus': [
		{ name: '480P · 832×480 (16:9)', value: '832*480' },
		{ name: '480P · 480×832 (9:16)', value: '480*832' },
		{ name: '480P · 624×624 (1:1)', value: '624*624' },
		{ name: '1080P · 1920×1080 (16:9)', value: '1920*1080' },
		{ name: '1080P · 1080×1920 (9:16)', value: '1080*1920' },
		{ name: '1080P · 1440×1440 (1:1)', value: '1440*1440' },
		{ name: '1080P · 1632×1248 (4:3)', value: '1632*1248' },
		{ name: '1080P · 1248×1632 (3:4)', value: '1248*1632' },
	],
	'wanx2.1-t2v-turbo': [
		{ name: '480P · 832×480 (16:9)', value: '832*480' },
		{ name: '480P · 480×832 (9:16)', value: '480*832' },
		{ name: '480P · 624×624 (1:1)', value: '624*624' },
		{ name: '720P · 1280×720 (16:9)', value: '1280*720' },
		{ name: '720P · 720×1280 (9:16)', value: '720*1280' },
		{ name: '720P · 960×960 (1:1)', value: '960*960' },
		{ name: '720P · 1088×832 (4:3)', value: '1088*832' },
		{ name: '720P · 832×1088 (3:4)', value: '832*1088' },
	],
	'wanx2.1-t2v-plus': [
		{ name: '720P · 1280×720 (16:9)', value: '1280*720' },
		{ name: '720P · 720×1280 (9:16)', value: '720*1280' },
		{ name: '720P · 960×960 (1:1)', value: '960*960' },
		{ name: '720P · 1088×832 (4:3)', value: '1088*832' },
		{ name: '720P · 832×1088 (3:4)', value: '832*1088' },
	],
};

export const TEXT_TO_VIDEO_SIZE_DEFAULTS: Record<string, string> = {
	'wan2.6-t2v': '1920*1080',
	'wan2.6-r2v': '1920*1080',
	'wan2.5-t2v-preview': '1920*1080',
	'wan2.2-t2v-plus': '1920*1080',
	'wanx2.1-t2v-turbo': '1280*720',
	'wanx2.1-t2v-plus': '1280*720',
};

export const TEXT_TO_VIDEO_SIZE_FALLBACKS: Record<string, string[]> = {
	'wan2.6-t2v': [
		'textSize',
		'textResolutionPreview',
		'textResolutionPlus',
		'textResolutionTurbo',
		'textResolutionPro',
	],
	'wan2.6-r2v': ['referenceSize'],
	'wan2.5-t2v-preview': [
		'textSize',
		'textResolutionPreview',
		'textResolutionPlus',
		'textResolutionTurbo',
		'textResolutionPro',
	],
	'wan2.2-t2v-plus': [
		'textSize',
		'textResolutionPreview',
		'textResolutionPlus',
		'textResolutionTurbo',
		'textResolutionPro',
	],
	'wanx2.1-t2v-turbo': [
		'textSize',
		'textResolutionPreview',
		'textResolutionPlus',
		'textResolutionTurbo',
		'textResolutionPro',
	],
	'wanx2.1-t2v-plus': [
		'textSize',
		'textResolutionPreview',
		'textResolutionPlus',
		'textResolutionTurbo',
		'textResolutionPro',
	],
};

export const TEXT_TO_VIDEO_ALLOWED_SIZES: Record<string, Set<string>> = Object.entries(
	TEXT_TO_VIDEO_SIZE_OPTIONS,
).reduce(
	(acc, [model, options]) => {
		acc[model] = new Set(options.map((option) => option.value));
		return acc;
	},
	{} as Record<string, Set<string>>,
);

export function listAllowedSizesForModel(model: string): string {
	const options = TEXT_TO_VIDEO_SIZE_OPTIONS[model];
	if (!options) {
		return 'unknown';
	}

	const grouped: Record<string, string[]> = {};

	for (const option of options) {
		const [width, height] = option.value.split('*');
		const ratio = `${width}×${height}`;

		const bucket = option.name.split('·')[0].trim();
		if (!grouped[bucket]) {
			grouped[bucket] = [];
		}
		grouped[bucket].push(ratio);
	}

	const formatted = Object.entries(grouped)
		.map(([tier, values]) => `${tier}: ${values.join(', ')}`)
		.join('; ');

	return formatted || 'unknown';
}

export const FIRST_FRAME_RESOLUTION_OPTIONS: Record<string, SizeOption[]> = {
	'wan2.6-i2v': [
		{ name: '1080P', value: '1080P' },
		{ name: '720P', value: '720P' },
	],
	'wan2.5-i2v-preview': [
		{ name: '1080P', value: '1080P' },
		{ name: '720P', value: '720P' },
		{ name: '480P', value: '480P' },
	],
	'wan2.2-i2v-flash': [
		{ name: '1080P', value: '1080P' },
		{ name: '720P', value: '720P' },
		{ name: '480P', value: '480P' },
	],
	'wan2.2-i2v-plus': [
		{ name: '1080P', value: '1080P' },
		{ name: '480P', value: '480P' },
	],
	'wanx2.1-i2v-turbo': [
		{ name: '720P', value: '720P' },
		{ name: '480P', value: '480P' },
	],
	'wanx2.1-i2v-plus': [{ name: '720P', value: '720P' }],
};

export const FIRST_FRAME_RESOLUTION_DEFAULTS: Record<string, string> = {
	'wan2.6-i2v': '1080P',
	'wan2.5-i2v-preview': '1080P',
	'wan2.2-i2v-flash': '720P',
	'wan2.2-i2v-plus': '1080P',
	'wanx2.1-i2v-turbo': '720P',
	'wanx2.1-i2v-plus': '720P',
};

export const FIRST_FRAME_RESOLUTION_ALLOWED: Record<string, Set<string>> = Object.entries(
	FIRST_FRAME_RESOLUTION_OPTIONS,
).reduce(
	(acc, [model, options]) => {
		acc[model] = new Set(options.map((option) => option.value));
		return acc;
	},
	{} as Record<string, Set<string>>,
);

export const FIRST_FRAME_DURATION_OPTIONS: Record<string, DurationOption[]> = {
	'wan2.6-i2v': [
		{ name: '5 Seconds', value: 5 },
		{ name: '10 Seconds', value: 10 },
		{ name: '15 Seconds', value: 15 },
	],
	'wan2.5-i2v-preview': [
		{ name: '5 Seconds', value: 5 },
		{ name: '10 Seconds', value: 10 },
	],
	'wan2.2-i2v-flash': [{ name: '5 Seconds', value: 5 }],
	'wan2.2-i2v-plus': [{ name: '5 Seconds', value: 5 }],
	'wanx2.1-i2v-turbo': [
		{ name: '3 Seconds', value: 3 },
		{ name: '4 Seconds', value: 4 },
		{ name: '5 Seconds', value: 5 },
	],
	'wanx2.1-i2v-plus': [{ name: '5 Seconds', value: 5 }],
};

export const FIRST_FRAME_DURATION_DEFAULTS: Record<string, number> = {
	'wan2.6-i2v': 5,
	'wan2.5-i2v-preview': 5,
	'wan2.2-i2v-flash': 5,
	'wan2.2-i2v-plus': 5,
	'wanx2.1-i2v-turbo': 5,
	'wanx2.1-i2v-plus': 5,
};

export const FIRST_FRAME_DURATION_ALLOWED: Record<string, Set<number>> = Object.entries(
	FIRST_FRAME_DURATION_OPTIONS,
).reduce(
	(acc, [model, options]) => {
		acc[model] = new Set(options.map((option) => option.value));
		return acc;
	},
	{} as Record<string, Set<number>>,
);

export function listFirstFrameResolutionsForModel(model: string): string {
	const options = FIRST_FRAME_RESOLUTION_OPTIONS[model];
	if (!options) {
		return 'unknown';
	}
	return options.map((option) => option.name).join(', ');
}

export function listFirstFrameDurationsForModel(model: string): string {
	const options = FIRST_FRAME_DURATION_OPTIONS[model];
	if (!options) {
		return 'unknown';
	}
	return options.map((option) => `${option.value}s`).join(', ');
}
