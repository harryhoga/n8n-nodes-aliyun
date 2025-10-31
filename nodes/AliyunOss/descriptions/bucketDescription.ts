import type { INodeProperties } from 'n8n-workflow';

export const bucketOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['bucket'],
			},
		},
		options: [
			{
				name: 'Create | 创建',
				value: 'create',
				description: 'Create a new bucket | 创建一个新的 Bucket',
				action: 'Create bucket | 创建 Bucket',
			},
			{
				name: 'Delete | 删除',
				value: 'delete',
				description: 'Delete a bucket | 删除指定 Bucket',
				action: 'Delete bucket | 删除 Bucket',
			},
			{
				name: 'Get Many | 批量获取',
				value: 'getAll',
				description: 'List buckets | 列出所有 Bucket',
				action: 'List buckets | 列出 Bucket',
			},
		],
		default: 'getAll',
	},
];

export const bucketFields: INodeProperties[] = [
	{
		displayName: 'Bucket Name | 存储桶名称',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'my-bucket',
		description: 'Name of the bucket to create | 新建 Bucket 的名称',
		displayOptions: {
			show: {
				resource: ['bucket'],
				operation: ['create'],
			},
		},
	},
	{
		displayName: 'Additional Fields | 其他参数',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field | 添加字段',
		default: {},
		displayOptions: {
			show: {
				resource: ['bucket'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'ACL | 访问控制',
				name: 'acl',
				type: 'options',
				default: 'private',
				options: [
					{
						name: 'Private',
						value: 'private',
					},
					{
						name: 'Public Read',
						value: 'public-read',
					},
					{
						name: 'Public Read Write',
						value: 'public-read-write',
					},
				],
				description: 'Bucket ACL policy | Bucket 访问控制策略',
			},
			{
				displayName: 'Storage Class | 存储类型',
				name: 'storageClass',
				type: 'options',
				default: 'Standard',
				options: [
					{ name: 'Standard | 标准存储', value: 'Standard' },
					{ name: 'IA (Infrequent Access) | 低频访问', value: 'IA' },
					{ name: 'Archive | 归档存储', value: 'Archive' },
					{ name: 'Cold Archive | 冷归档', value: 'ColdArchive' },
					{ name: 'Deep Cold Archive | 深度冷归档', value: 'DeepColdArchive' },
				],
				description: 'Bucket storage class | Bucket 存储类型',
			},
			{
				displayName: 'Data Redundancy Type | 数据冗余类型',
				name: 'dataRedundancyType',
				type: 'options',
				default: 'LRS',
				options: [
					{ name: 'LRS (Local Redundancy) | 本地冗余存储', value: 'LRS' },
					{ name: 'ZRS (Zone Redundancy) | 同城冗余存储', value: 'ZRS' },
				],
				description: 'Data redundancy type | 数据冗余类型',
			},
		],
	},
	{
		displayName: 'Bucket Name | 存储桶名称',
		name: 'targetName',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'my-bucket',
		description: 'Bucket name to delete | 要删除的 Bucket 名称',
		displayOptions: {
			show: {
				resource: ['bucket'],
				operation: ['delete'],
			},
		},
	},
	{
		displayName: 'Return All | 返回全部',
		name: 'returnAll',
		type: 'boolean',
		default: true,
		description: 'Whether to return all results or only up to a given limit | 是否返回全部 Bucket',
		displayOptions: {
			show: {
				resource: ['bucket'],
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
		description: 'Maximum number of buckets to return | 限制返回的数量',
		displayOptions: {
			show: {
				resource: ['bucket'],
				operation: ['getAll'],
				returnAll: [false],
			},
		},
	},
];
