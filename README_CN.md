# n8n-nodes-aliyun-bailian

这是一个 n8n 社区节点,允许你在 n8n 工作流中通过独立凭据集成阿里云百炼(Aliyun Bailian) AI 能力与 OSS 存储能力。

[n8n](https://n8n.io/) 是一个 [fair-code licensed](https://docs.n8n.io/reference/license/) 工作流自动化平台。

[安装](#安装)
[操作功能](#操作功能)
[凭据](#凭据)
[兼容性](#兼容性)
[用法](#用法)
[资源](#资源)
[版本历史](#版本历史)

## 安装

请参考 [n8n 社区节点安装指南](https://docs.n8n.io/integrations/community-nodes/installation/) 进行安装。

## 操作功能

### 阿里云百炼节点 (Aliyun Bailian)

#### 视频操作

- **文生视频** - 根据文本提示词生成视频 (模型: wan2.6-t2v, wan2.5-t2v-preview, wan2.2-t2v-plus, wanx2.1-t2v-turbo, wanx2.1-t2v-plus)
- **图生视频(首帧)** - 从单张关键帧图像生成连贯视频 (模型: wan2.6-i2v, wan2.5-i2v-preview 等)
- **图生视频(首尾帧)** - 将首尾关键帧补间生成完整视频
- **参考生视频** - 结合参考视频与提示词生成新视频 (模型: wan2.6-r2v)
- **视频换人** - 通义万相 Animate Mix 模型，可将目标人像替换到背景视频中 (模型: wan2.2-animate-mix)
- **图生动作** - 通义万相 Animate Move 模型，利用驱动视频让静态人像动起来 (模型: wan2.2-animate-move)
- **Emoji 视频生成** - 根据人像图片与模板生成动效表情包视频 (模型: emoji-v1)
- **视频编辑与特效** - 对现有素材应用通义万相提供的编辑能力
- **VideoRetalk 口型复刻** - 使用 VideoRetalk 将音频口型同步到目标视频 (模型: videoretalk)

#### 图片操作

- **文生图** - 根据文本提示词生成图片 (模型: wan2.6-t2i, z-image-turbo, wan2.5-t2i-preview 等)
- **图生图(通义万相)** - 使用万相图像编辑转换图片 (模型: wan2.5-i2i-preview, wanx2.1-imageedit)
- **多模态图像编辑(Qwen)** - 支持多图输入与文本指令的图像编辑 (模型: qwen-image-edit, qwen-image-edit-plus, qwen-image-edit-max)
- **万相 2.6 图像生成与编辑** - 使用 wan2.6-image 同时支持纯文生图与图文编辑,并可选图文混排输出 (模型: wan2.6-image)

#### 视觉理解

- **视觉理解** - 使用 Qwen-VL 模型对图片或视频进行问答,支持图+视频混合输入 (模型: qwen3-vl-plus, qwen-vl-plus, qwen-vl-max)

#### 音频操作

- **文本转语音(Qwen TTS)** - 将文本内容合成为语音音频，支持多种音色和语言
- **Fun-ASR 录音文件识别** - 语音转文本。

#### 任务操作

- **任务状态查询** - 查询指定任务 ID 的当前状态，支持轮询等待任务完成

### 阿里云 OSS 节点 (Aliyun OSS)

#### Bucket 管理

- 创建 Bucket
- 删除 Bucket
- 列出所有 Bucket

#### 文件夹管理

- 创建文件夹
- 删除文件夹
- 列出文件夹

#### 文件管理

- 上传文件
- 下载文件
- 删除文件
- 复制文件
- 列出文件

## 凭据

使用本项目的节点需分别配置下列凭据类型:

- **Aliyun Bailian API**: 提供 Bearer Token。请在阿里云百炼控制台开通服务并生成 API Token,随后在 n8n 凭据管理中选择该类型进行配置。
- **Aliyun OSS API**: 提供 OSS AccessKeyId、AccessKeySecret(可选 STS Token)、Endpoint 或 Region、默认 Bucket 以及自定义域名等字段,供 OSS 节点使用。

## 兼容性

- 最低兼容 n8n 版本：1.20.0
- 推荐使用最新版 n8n 进行测试与开发
- 已在 n8n 1.20.x ~ 1.24.x 版本下通过手动测试

## 用法

1. 在 n8n 工作流中添加“AliBailian Video”节点。
2. 分别配置所需的 API 凭据。
3. 选择资源类型(Task 或 Video)及操作。
4. 填写必要参数,可通过高级选项扩展请求体。
5. 如需异步任务结果,启用任务轮询。

更多 n8n 入门请参考 [Try it out](https://docs.n8n.io/try-it-out/) 文档。

## 资源

- [n8n 社区节点文档](https://docs.n8n.io/integrations/#community-nodes)
- [阿里百炼官方文档](https://help.aliyun.com/)

## 版本历史

- v0.1.0 首次发布,支持文本/图片生成视频、视频编辑、任务轮询。
- v0.2.0 新增 Aliyun OSS 节点,支持 Bucket、文件夹与文件管理功能。
- v0.3.0 新增 Fun-ASR 录音文件识别能力,并在 OSS 操作中保留输入二进制数据。
