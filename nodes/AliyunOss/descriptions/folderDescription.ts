import type { INodeProperties } from 'n8n-workflow';

export const folderOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['folder'],
			},
		},
		options: [
			{
				name: 'Create | 创建',
				value: 'create',
				description: 'Create folder | 创建目录',
				action: 'Create folder | 创建目录',
			},
			{
				name: 'Delete | 删除',
				value: 'delete',
				description: 'Delete folder | 删除目录',
				action: 'Delete folder | 删除目录',
			},
			{
				name: 'Get Many | 批量获取',
				value: 'getAll',
				description: 'List folders | 列出目录',
				action: 'List folders | 列出目录',
			},
		],
		default: 'create',
	},
];

export const folderFields: INodeProperties[] = [
	{
		displayName: 'Bucket Name | 存储桶名称',
		name: 'bucketName',
		type: 'string',
		default: '',
		description:
			'Target bucket name, falls back to credential bucket | 目标 Bucket 名称,留空时使用凭据的默认值',
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['create', 'delete', 'getAll'],
			},
		},
	},
	{
		displayName: 'Use Custom Domain | 使用自定义域名',
		name: 'bucketUseCustomDomain',
		type: 'boolean',
		default: false,
		description:
			'Whether to replace the default OSS endpoint with a custom domain when generating folder URLs | 是否使用自定义域名替换默认 OSS 域名生成目录链接',
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['getAll'],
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
				resource: ['folder'],
				operation: ['getAll'],
				bucketUseCustomDomain: [true],
			},
		},
	},
	{
		displayName: 'Folder Name | 目录名称',
		name: 'folderName',
		type: 'string',
		required: true,
		default: '',
		description: 'Name of the folder to create | 要创建的目录名称',
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['create'],
			},
		},
	},
	{
		displayName: 'Parent Folder Key | 父目录路径',
		name: 'parentFolderKey',
		type: 'string',
		default: '',
		description:
			'Optional parent folder key without leading slash | 父目录路径(可选,末尾无需 /)',
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['create'],
			},
		},
	},
	{
		displayName: 'Folder Key | 目录 Key',
		name: 'folderKey',
		type: 'string',
		required: true,
		default: '',
		description:
			'Full folder key to delete (e.g. documents/reports/) | 要删除的目录完整路径,例如 documents/reports/',	
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['delete'],
			},
		},
	},
	{
		displayName: 'Recursive | 递归删除',
		name: 'recursive',
		type: 'boolean',
		default: false,
		description:
			'Whether to delete all objects under the folder recursively | 是否递归删除目录下所有对象',
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['delete'],
			},
		},
	},
	{
		displayName: 'Return All | 返回全部',
		name: 'returnAll',
		type: 'boolean',
		default: true,
		description: 'Whether to return all results or only up to a given limit | 是否返回全部目录',
		displayOptions: {
			show: {
				resource: ['folder'],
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
		description: 'Maximum number of folders to return | 限制返回的目录数量',
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['getAll'],
				returnAll: [false],
			},
		},
	},
	{
		displayName: 'Options | 其他选项',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option | 添加选项',
		default: {},
		description: 'Additional filters | 额外筛选条件',
		displayOptions: {
			show: {
				resource: ['folder'],
				operation: ['getAll'],
			},
		},
		options: [
			{
				displayName: 'Prefix | 目录前缀',
				name: 'prefix',
				type: 'string',
				default: '',
				description:
					'Only return folders that start with this prefix | 仅返回以该前缀开头的目录',
			},
			{
				displayName: 'Base Folder | 基准目录',
				name: 'baseFolder',
				type: 'string',
				default: '',
				description:
					'Base folder to trim from returned folder names | 结果中去除的基准目录前缀',
			},
		],
	},
];
