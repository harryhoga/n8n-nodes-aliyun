import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { aliyunOssProperties } from './descriptions';
import { createOssClient } from './helpers/client';
import {
	listBuckets,
	createBucket,
	deleteBucket,
	createFolder,
	deleteFolder,
	listFolders,
	listFiles,
	uploadFile,
	downloadFile,
	deleteFile,
	copyFile,
} from './helpers/operations';

function normalizeCustomDomain(raw?: unknown): string | undefined {
	if (typeof raw !== 'string') return undefined;
	const trimmed = raw.trim();
	if (!trimmed) return undefined;
	return trimmed.replace(/\/+$/, '');
}

export class AliyunOss implements INodeType {
	/**
	 * 节点元数据定义 / Node description definition.
	 */
	description: INodeTypeDescription = {
		displayName: 'Aliyun OSS | 阿里云对象存储',
		name: 'aliyunOss',
		icon: 'file:alibailian.svg',
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description: '管理阿里云 OSS 上的 Bucket、文件夹与文件 / Manage Aliyun OSS buckets, folders, and files.',
		defaults: {
			name: 'Aliyun OSS | 阿里云对象存储',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'aliyunOssApi',
				required: true,
			},
		],
		properties: aliyunOssProperties,
	};

	/**
	 * 主执行入口 / Node execute function.
	 */
	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = (await this.getCredentials('aliyunOssApi')) as IDataObject;
		const defaultBucket = credentials.ossBucket as string | undefined;
		const credentialCustomDomain =
			normalizeCustomDomain(
				credentials.ossUseCustomDomain ? (credentials.ossCustomDomain as string | undefined) : undefined,
			);
		if (credentials.ossUseCustomDomain && !credentialCustomDomain) {
			throw new NodeOperationError(this.getNode(), '在凭据中启用了自定义域名,但未提供有效的 OSS 自定义域名。', {
				description: 'Provide a valid custom domain such as https://assets.example.com when enabling custom domains.',
			});
		}

		const client = createOssClient(credentials, this.getNode());

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const inputBinary = items[i].binary;

			const attachInputBinary = (executionItems: INodeExecutionData[]) => {
				if (!inputBinary) {
					return;
				}

				for (const executionItem of executionItems) {
					if (!executionItem.binary) {
						executionItem.binary = inputBinary;
					}
				}
			};

			const resolveBucketCustomDomain = (itemIndex: number): string | undefined => {
				let domain = credentialCustomDomain;
				const useCustomDomain = this.getNodeParameter('bucketUseCustomDomain', itemIndex, false) as boolean;
				if (useCustomDomain) {
					const rawDomain = this.getNodeParameter('bucketCustomDomain', itemIndex, '') as string;
					const normalized = normalizeCustomDomain(rawDomain);
					if (!normalized) {
						throw new NodeOperationError(this.getNode(), '请提供有效的自定义域名,例如 https://assets.example.com', {
							description: 'Provide a fully-qualified custom domain when enabling the custom domain switch.',
							itemIndex,
						});
					}
					domain = normalized;
				}
				return domain;
			};

				if (resource === 'bucket') {
					if (operation === 'create') {
						const name = this.getNodeParameter('name', i) as string;
						const additionalFields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;

						const result = await createBucket(client, name, additionalFields);
						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray([result]),
							{ itemData: { item: i } },
						);
						attachInputBinary(executionData);
						returnData.push(...executionData);
						continue;
					}

					if (operation === 'delete') {
						const name = this.getNodeParameter('targetName', i) as string;
						const result = await deleteBucket(client, name);
						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray([result]),
							{ itemData: { item: i } },
						);
						attachInputBinary(executionData);
						returnData.push(...executionData);
						continue;
					}

				if (operation === 'getAll') {
					const returnAll = this.getNodeParameter('returnAll', i) as boolean;
					const limit = returnAll ? undefined : (this.getNodeParameter('limit', i) as number);

					const buckets = await listBuckets(client, { returnAll, limit });
					const bucketsWithDomain = credentialCustomDomain
						? buckets.map((bucket) => ({ ...bucket, customDomain: credentialCustomDomain }))
						: buckets;
					const executionData = this.helpers.constructExecutionMetaData(
						this.helpers.returnJsonArray(bucketsWithDomain),
						{ itemData: { item: i } },
					);
					returnData.push(...executionData);
					continue;
				}

					throw new NodeOperationError(
						this.getNode(),
						`未支持的 Bucket 操作: ${operation}`,
					);
				}

				if (resource === 'folder') {
					if (operation === 'create') {
						const bucketName = this.getNodeParameter('bucketName', i, '') as string;
						const folderName = this.getNodeParameter('folderName', i) as string;
						const parentFolderKey = this.getNodeParameter('parentFolderKey', i, '') as string;

						const parts = [];
						if (parentFolderKey) {
							parts.push(parentFolderKey.replace(/^\//, '').replace(/\/$/, ''));
						}
						parts.push(folderName.replace(/^\//, '').replace(/\/$/, ''));
						const folderKey = parts.filter(Boolean).join('/');

						const result = await createFolder(
							client,
							this.getNode(),
							bucketName || undefined,
							defaultBucket,
							folderKey,
						);
						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray([result]),
							{ itemData: { item: i } },
						);
						attachInputBinary(executionData);
						returnData.push(...executionData);
						continue;
					}

					if (operation === 'delete') {
						const bucketName = this.getNodeParameter('bucketName', i, '') as string;
						const folderKey = this.getNodeParameter('folderKey', i) as string;
						const recursive = this.getNodeParameter('recursive', i) as boolean;

						const result = await deleteFolder(
							client,
							this.getNode(),
							bucketName || undefined,
							defaultBucket,
							folderKey,
							{ recursive },
						);
						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray([result]),
							{ itemData: { item: i } },
						);
						attachInputBinary(executionData);
						returnData.push(...executionData);
						continue;
					}

				if (operation === 'getAll') {
					const bucketName = this.getNodeParameter('bucketName', i, '') as string;
					const returnAll = this.getNodeParameter('returnAll', i) as boolean;
					const limit = returnAll ? undefined : (this.getNodeParameter('limit', i) as number);
					const options = this.getNodeParameter('options', i, {}) as IDataObject;
					const customDomain = resolveBucketCustomDomain(i);

					const folders = await listFolders(
						client,
						this.getNode(),
						bucketName || undefined,
						defaultBucket,
						{
							prefix: options.prefix as string | undefined,
							baseFolder: options.baseFolder as string | undefined,
							returnAll,
							limit,
							customDomain,
						},
					);

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(folders),
							{ itemData: { item: i } },
						);
						returnData.push(...executionData);
						continue;
					}

					throw new NodeOperationError(
						this.getNode(),
						`未支持的 Folder 操作: ${operation}`,
					);
				}

			if (resource === 'file') {

				if (operation === 'upload') {
					const bucketName = this.getNodeParameter('bucketName', i, '') as string;
					const folderKey = this.getNodeParameter('folderKey', i, '') as string;
					const fileName = this.getNodeParameter('fileName', i) as string;
					const binaryData = this.getNodeParameter('binaryData', i) as boolean;
					const mimeTypeParam = this.getNodeParameter('mimeType', i, '') as string;
					const customDomain = resolveBucketCustomDomain(i);

						const segments = [];
						if (folderKey) {
							segments.push(folderKey.replace(/^\//, '').replace(/\/$/, ''));
						}
						segments.push(fileName.replace(/^\/+/, ''));
						const objectKey = segments.filter(Boolean).join('/');

					let content: Buffer;
					let mimeType = mimeTypeParam || undefined;

					if (binaryData) {
						const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;
						const binaryDataObj = this.helpers.assertBinaryData(i, binaryPropertyName);
						content = await this.helpers.getBinaryDataBuffer(i, binaryPropertyName);
						mimeType = mimeType ?? binaryDataObj.mimeType ?? undefined;
					} else {
						const base64Input = (this.getNodeParameter('fileContent', i) as string) || '';
						const sanitizedInput = base64Input.replace(/\s+/g, '');

						if (!sanitizedInput) {
							throw new NodeOperationError(
								this.getNode(),
								'请填写 Base64 编码的文件内容。',
								{ description: 'File Content 需要提供 Base64 字符串。' },
							);
						}

						const remainder = sanitizedInput.length % 4;
						if (remainder === 1) {
							throw new NodeOperationError(
								this.getNode(),
								'Base64 字符串看起来不合法,请检查内容是否被截断。',
								{ description: 'Invalid Base64 string: length modulo 4 equals 1.' },
							);
						}

						const normalizedBase64 =
							remainder === 0 ? sanitizedInput : sanitizedInput.padEnd(sanitizedInput.length + (4 - remainder), '=');
						content = Buffer.from(normalizedBase64, 'base64');
						const reconverted = content.toString('base64');
						if (reconverted.replace(/=+$/, '') !== sanitizedInput.replace(/=+$/, '')) {
							throw new NodeOperationError(
								this.getNode(),
								'File Content 不是有效的 Base64 字符串,请重新检查。',
								{ description: 'Provided Base64 string could not be decoded losslessly.' },
							);
						}
					}

						const result = await uploadFile(
							client,
							this.getNode(),
							bucketName || undefined,
							defaultBucket,
							objectKey,
							content,
							{ mimeType, customDomain },
						);

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray([result]),
							{ itemData: { item: i } },
						);
						attachInputBinary(executionData);
						returnData.push(...executionData);
						continue;
					}

				if (operation === 'download') {
					const bucketName = this.getNodeParameter('bucketName', i, '') as string;
					const fileKey = this.getNodeParameter('fileKey', i) as string;
					const downloadPropertyName = this.getNodeParameter('downloadPropertyName', i) as string;
					const customDomain = resolveBucketCustomDomain(i);

						const result = await downloadFile(
							client,
							this.getNode(),
							bucketName || undefined,
							defaultBucket,
							fileKey,
							customDomain,
						);

						const fileName = fileKey.split('/').pop() ?? fileKey;
						const binaryData = await this.helpers.prepareBinaryData(
							result.content,
							fileName,
							(result.meta.contentType as string) || undefined,
						);

						const executionData = this.helpers.constructExecutionMetaData(
							[
								{
									json: result.meta,
									binary: {
										[downloadPropertyName]: binaryData,
									},
								},
							],
							{ itemData: { item: i } },
						);
						returnData.push(...executionData);
						continue;
					}

					if (operation === 'delete') {
						const bucketName = this.getNodeParameter('bucketName', i, '') as string;
						const fileKey = this.getNodeParameter('fileKey', i) as string;

						const result = await deleteFile(
							client,
							this.getNode(),
							bucketName || undefined,
							defaultBucket,
							fileKey,
						);
						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray([result]),
							{ itemData: { item: i } },
						);
						attachInputBinary(executionData);
						returnData.push(...executionData);
						continue;
					}

					if (operation === 'copy') {
						const sourceBucket = this.getNodeParameter('sourceBucket', i, '') as string;
						const sourceKey = this.getNodeParameter('sourceKey', i) as string;
						const targetBucket = this.getNodeParameter('targetBucket', i, '') as string;
						const targetKey = this.getNodeParameter('targetKey', i) as string;

						const result = await copyFile(
							client,
							this.getNode(),
							{
								bucket: sourceBucket || undefined,
								key: sourceKey,
							},
							{
								bucket: targetBucket || undefined,
								key: targetKey,
							},
							defaultBucket,
						);

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray([result]),
							{ itemData: { item: i } },
						);
						attachInputBinary(executionData);
						returnData.push(...executionData);
						continue;
					}

				if (operation === 'getAll') {
					const bucketName = this.getNodeParameter('bucketName', i, '') as string;
					const returnAll = this.getNodeParameter('returnAll', i) as boolean;
					const limit = returnAll ? undefined : (this.getNodeParameter('limit', i) as number);
					const options = this.getNodeParameter('options', i, {}) as IDataObject;
					const customDomain = resolveBucketCustomDomain(i);

						const files = await listFiles(
							client,
							this.getNode(),
							bucketName || undefined,
							defaultBucket,
							{
								prefix: options.prefix as string | undefined,
								returnAll,
								limit,
							},
							customDomain,
						);

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(files),
							{ itemData: { item: i } },
						);
						returnData.push(...executionData);
						continue;
					}

					throw new NodeOperationError(
						this.getNode(),
						`未支持的 File 操作: ${operation}`,
					);
				}

				throw new NodeOperationError(
					this.getNode(),
					`未支持的资源类型: ${resource}`,
				);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error instanceof Error ? error.message : error,
						},
						pairedItem: [{ item: i }],
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
