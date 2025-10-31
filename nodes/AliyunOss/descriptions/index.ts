import type { INodeProperties } from 'n8n-workflow';
import { bucketFields, bucketOperations } from './bucketDescription';
import { folderFields, folderOperations } from './folderDescription';
import { fileFields, fileOperations } from './fileDescription';

const resourceProperty: INodeProperties = {
	displayName: 'Resource | 资源',
	name: 'resource',
	type: 'options',
	noDataExpression: true,
	options: [
		{
			name: 'Bucket | 存储桶',
			value: 'bucket',
		},
		{
			name: 'Folder | 目录',
			value: 'folder',
		},
		{
			name: 'File | 文件',
			value: 'file',
		},
	],
	default: 'file',
};

export const aliyunOssProperties: INodeProperties[] = [
	resourceProperty,
	...bucketOperations,
	...bucketFields,
	...folderOperations,
	...folderFields,
	...fileOperations,
	...fileFields,
];
