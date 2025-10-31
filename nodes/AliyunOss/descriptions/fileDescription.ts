import type { INodeProperties } from 'n8n-workflow';

export const fileOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['file'],
			},
		},
		options: [
			{
				name: 'Upload | 上传',
				value: 'upload',
				description: 'Upload file | 上传文件',
				action: 'Upload file | 上传文件',
			},
			{
				name: 'Download | 下载',
				value: 'download',
				description: 'Download file | 下载文件',
				action: 'Download file | 下载文件',
			},
			{
				name: 'Delete | 删除',
				value: 'delete',
				description: 'Delete file | 删除文件',
				action: 'Delete file | 删除文件',
			},
			{
				name: 'Copy | 复制',
				value: 'copy',
				description: 'Copy file | 复制文件',
				action: 'Copy file | 复制文件',
			},
			{
				name: 'Get Many | 批量获取',
				value: 'getAll',
				description: 'List files | 列出文件',
				action: 'List files | 列出文件',
			},
		],
		default: 'upload',
	},
];

export const fileFields: INodeProperties[] = [
	{
		displayName: 'Bucket Name | 存储桶名称',
		name: 'bucketName',
		type: 'string',
		default: '',
		description:
			'Target bucket name, falls back to credential bucket | 目标 Bucket 名称,留空时使用凭据默认值',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload', 'download', 'delete', 'getAll'],
			},
		},
	},
	{
		displayName: 'Use Custom Domain | 使用自定义域名',
		name: 'bucketUseCustomDomain',
		type: 'boolean',
		default: false,
		description:
			'Whether to replace the default OSS endpoint with a custom domain when generating file URLs | 是否使用自定义域名替换默认 OSS 域名生成文件链接',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload', 'download', 'delete', 'getAll'],
			},
		},
	},
	{
		displayName: 'Custom Domain | 自定义域名',
		name: 'bucketCustomDomain',
		type: 'string',
		default: '',
		placeholder: 'https://assets.example.com',
		description:
			'Custom domain bound to this bucket (include protocol). Example: https://assets.example.com | 绑定到该 Bucket 的自定义域名(需包含协议,例如 https://assets.example.com)',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload', 'download', 'delete', 'getAll'],
				bucketUseCustomDomain: [true],
			},
		},
	},
	{
		displayName: 'File Name | 文件名',
		name: 'fileName',
		type: 'string',
		required: true,
		default: '',
		description:
			'Name of the file to upload (without folder prefix) | 要上传的文件名(不包含目录前缀)',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload'],
			},
		},
	},
	{
		displayName: 'Folder Key | 文件夹 Key',
		name: 'folderKey',
		type: 'string',
		default: '',
		description:
			'Optional folder prefix | 可选文件夹路径(例如 documents/reports)',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload', 'getAll'],
			},
		},
	},
	{
		displayName: 'Binary Data | 二进制数据',
		name: 'binaryData',
		type: 'boolean',
		default: true,
		description: 'Upload from binary data | 是否从输入中的二进制数据上传',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload'],
			},
		},
	},
	{
		displayName: 'Binary Property | 二进制属性名',
		name: 'binaryPropertyName',
		type: 'string',
		default: 'data',
		description:
			'Binary property that holds the file contents | 输入项中包含文件数据的二进制属性',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload'],
				binaryData: [true],
			},
		},
	},
	{
		displayName: 'File Content (Base64) | 文件内容(Base64)',
		name: 'fileContent',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		default: '',
		description:
			'Base64 encoded content to upload | 要上传的 Base64 编码内容',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload'],
				binaryData: [false],
			},
		},
	},
	{
		displayName: 'MIME Type | MIME 类型',
		name: 'mimeType',
		type: 'string',
		default: '',
		description:
			'Optional MIME type override | 覆盖默认 MIME 类型',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['upload'],
			},
		},
	},
	{
		displayName: 'File Key | 文件 Key',
		name: 'fileKey',
		type: 'string',
		required: true,
		default: '',
		description: 'Full object key on OSS | OSS 上文件的完整 Key',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['download', 'delete'],
			},
		},
	},
	{
		displayName: 'Binary Property | 二进制属性名',
		name: 'downloadPropertyName',
		type: 'string',
		default: 'data',
		description:
			'Binary property name for downloaded content | 下载结果写入的二进制属性名称',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['download'],
			},
		},
	},
	{
		displayName: 'Source Bucket | 源 Bucket',
		name: 'sourceBucket',
		type: 'string',
		default: '',
		description:
			'Source bucket name, falls back to credential bucket | 源 Bucket 名称,留空使用凭据默认值',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['copy'],
			},
		},
	},
	{
		displayName: 'Source Key | 源对象 Key',
		name: 'sourceKey',
		type: 'string',
		required: true,
		default: '',
		description: 'Object key to copy | 要复制的对象 Key',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['copy'],
			},
		},
	},
	{
		displayName: 'Target Bucket | 目标 Bucket',
		name: 'targetBucket',
		type: 'string',
		default: '',
		description:
			'Destination bucket name, falls back to credential bucket | 目标 Bucket 名称,留空使用凭据默认值',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['copy'],
			},
		},
	},
	{
		displayName: 'Target Key | 目标对象 Key',
		name: 'targetKey',
		type: 'string',
		required: true,
		default: '',
		description: 'Target object key | 目标对象 Key',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['copy'],
			},
		},
	},
	{
		displayName: 'Return All | 返回全部',
		name: 'returnAll',
		type: 'boolean',
		default: true,
		description: 'Whether to return all files | 是否返回全部文件',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['getAll'],
			},
		},
	},
	{
		displayName: 'Limit | 数量上限',
		name: 'limit',
		type: 'number',
		typeOptions: {
			minValue: 1,
			maxValue: 1000,
		},
		default: 50,
		description: 'Maximum number of files to return | 限制返回的文件数量',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['getAll'],
				returnAll: [false],
			},
		},
	},
	{
		displayName: 'Options | 其他选项',
		name: 'options',
		type: 'collection',
		default: {},
		placeholder: 'Add Option | 添加选项',
		description: 'Additional filters | 额外筛选条件',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['getAll'],
			},
		},
		options: [
			{
				displayName: 'Prefix | 前缀',
				name: 'prefix',
				type: 'string',
				default: '',
				description: 'Only return keys with this prefix | 仅返回以此前缀开头的对象',
			},
		],
	},
];
