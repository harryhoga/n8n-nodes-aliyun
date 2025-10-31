import type { ObjectMeta } from 'ali-oss';
import type { IDataObject, INode } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { useBucket } from './client';
import type { OssClient } from './loader';

interface BucketListOptions {
	returnAll: boolean;
	limit?: number;
	prefix?: string;
}

interface ObjectListOptions {
	returnAll: boolean;
	limit?: number;
	prefix?: string;
	delimiter?: string;
}

interface FolderListOptions extends ObjectListOptions {
	baseFolder?: string;
	customDomain?: string;
}

interface DeleteFolderOptions {
	recursive?: boolean;
}

function normalizeCustomDomain(domain?: string): string | undefined {
	if (!domain) return undefined;
	const trimmed = domain.trim().replace(/\/+$/, '');
	return trimmed ? trimmed : undefined;
}

function buildPublicUrl(client: OssClient, key: string, customDomain?: string): string {
	const normalizedDomain = normalizeCustomDomain(customDomain);
	const objectKey = key.replace(/^\/+/, '');
	const ossWithHelpers = client as OssClient & {
		generateObjectUrl?: (name: string, baseUrl?: string) => string;
		getObjectUrl?: (name: string, baseUrl?: string) => string;
		signatureUrl?: (name: string, options?: Record<string, any>) => string;
	};

	const buildViaSdk = (baseUrl?: string): string | undefined => {
		if (typeof ossWithHelpers.generateObjectUrl === 'function') {
			return baseUrl !== undefined
				? ossWithHelpers.generateObjectUrl(objectKey, baseUrl)
				: ossWithHelpers.generateObjectUrl(objectKey);
		}
		if (typeof ossWithHelpers.getObjectUrl === 'function') {
			return baseUrl !== undefined
				? ossWithHelpers.getObjectUrl(objectKey, baseUrl)
				: ossWithHelpers.getObjectUrl(objectKey);
		}
		return undefined;
	};

	const baseUrl = normalizedDomain;
	const urlFromSdk = buildViaSdk(baseUrl);
	if (urlFromSdk) {
		return urlFromSdk;
	}

	if (!baseUrl && typeof ossWithHelpers.signatureUrl === 'function') {
		return ossWithHelpers.signatureUrl(objectKey, { expires: 3600 });
	}

	if (baseUrl) {
		return `${baseUrl}/${objectKey}`;
	}

	return objectKey;
}

/**
 * 列出全部 Bucket / List buckets with pagination support.
 */
export async function listBuckets(
	client: OssClient,
	options: BucketListOptions,
): Promise<IDataObject[]> {
	const { returnAll, limit, prefix } = options;
	const collected: IDataObject[] = [];
	let nextMarker: string | undefined;

	do {
		const query: Record<string, any> = {};
		if (prefix) {
			query.prefix = prefix;
		}
		if (!returnAll && limit !== undefined) {
			query['max-keys'] = Math.min(limit - collected.length, 1000);
			if (query['max-keys'] <= 0) break;
		}
		if (nextMarker) {
			query.marker = nextMarker;
		}

		const response = await client.listBuckets(query);
		const buckets = response.buckets ?? [];
		for (const bucket of buckets) {
			collected.push({
				name: bucket.name,
				region: bucket.location,
				creationDate: bucket.creationDate,
				storageClass: bucket.storageClass,
				extranetEndpoint: bucket.extranetEndpoint,
				intranetEndpoint: bucket.intranetEndpoint,
			});
		}

		nextMarker = response.nextMarker;

		if (!returnAll || !response.isTruncated) {
			break;
		}
	} while (true);

	return limit !== undefined && !returnAll
		? collected.slice(0, limit)
		: collected;
}

/**
 * 创建 Bucket / Create a bucket.
 */
export async function createBucket(
	client: OssClient,
	name: string,
	options: IDataObject,
): Promise<IDataObject> {
	const createOptions: Record<string, any> = {};

	if (options.acl) {
		createOptions.acl = options.acl as string;
	}
	if (options.storageClass) {
		createOptions.storageClass = options.storageClass;
	}
	if (options.dataRedundancyType) {
		createOptions.dataRedundancyType = options.dataRedundancyType;
	}
	if (options.meta && typeof options.meta === 'object') {
		createOptions.meta = options.meta;
	}

	const response = await client.putBucket(name, createOptions);

	return {
		name,
		location: response.res?.headers?.location,
		status: response.res?.status,
	};
}

/**
 * 删除 Bucket / Delete a bucket.
 */
export async function deleteBucket(client: OssClient, name: string): Promise<IDataObject> {
	await client.deleteBucket(name);
	return { success: true, name };
}

/**
 * 统一对象列出逻辑 / Unified object listing helper.
 */
async function listObjectsInternal(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	options: ObjectListOptions,
): Promise<ObjectMeta[]> {
	const activeBucket = useBucket(client, node, bucketName, credentialBucket);

	const { returnAll, limit, prefix, delimiter } = options;
	const collected: ObjectMeta[] = [];
	let continuationToken: string | undefined;

	do {
		const query: Record<string, any> = {};
		if (prefix) {
			query.prefix = prefix;
		}
		if (delimiter) {
			query.delimiter = delimiter;
		}
		if (continuationToken) {
			query['continuation-token'] = continuationToken;
		}
		if (!returnAll && limit !== undefined) {
			query['max-keys'] = Math.min(limit - collected.length, 1000);
			if (query['max-keys'] <= 0) break;
		}

		const response: any = await client.listV2(query);

		const objects = (response.objects as ObjectMeta[]) ?? [];
		for (const obj of objects) {
			if (obj && obj.name && !obj.name.includes('..')) {
				collected.push({
					...obj,
					name: obj.name,
					key: obj.name,
					bucket: activeBucket,
				});
			}
		}

		if (!returnAll) {
			break;
		}

		continuationToken = response.nextContinuationToken;
		if (!response.isTruncated || !continuationToken) {
			break;
		}
	} while (true);

	return limit !== undefined && !returnAll
		? collected.slice(0, limit)
		: collected;
}

/**
 * 列出文件对象 / List file objects.
 */
export async function listFiles(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	options: ObjectListOptions,
	customDomain?: string,
): Promise<IDataObject[]> {
	const objects = await listObjectsInternal(client, node, bucketName, credentialBucket, options);
	return objects
		.filter((obj) => obj.size !== 0 && !obj.name.endsWith('/'))
		.map((obj) => ({
			name: obj.name,
			size: obj.size,
			etag: obj.etag,
			lastModified: obj.lastModified,
			type: obj.type,
			owner: obj.owner,
			storageClass: obj.storageClass,
			bucket: obj.bucket,
			url: buildPublicUrl(client, obj.name, customDomain),
		}));
}

/**
 * 列出文件夹 / List folders based on prefixes.
 */
export async function listFolders(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	options: FolderListOptions,
): Promise<IDataObject[]> {
	const activeBucket = useBucket(client, node, bucketName, credentialBucket);
	const { prefix, returnAll, limit, baseFolder, customDomain } = options;

	const collected: string[] = [];
	let continuationToken: string | undefined;

	do {
		const query: Record<string, any> = {
			delimiter: '/',
		};
		if (prefix) {
			query.prefix = prefix.endsWith('/') ? prefix : `${prefix}/`;
		}
		if (continuationToken) {
			query['continuation-token'] = continuationToken;
		}
		if (!returnAll && limit !== undefined) {
			query['max-keys'] = Math.min(limit - collected.length, 1000);
			if (query['max-keys'] <= 0) break;
		}

		const response: any = await client.listV2(query);
		const prefixes: string[] = response.prefixes ?? response.commonPrefixes ?? [];

		for (const item of prefixes) {
			if (!collected.includes(item)) {
				collected.push(item);
			}
		}

		if (!returnAll) {
			break;
		}

		continuationToken = response.nextContinuationToken;
		if (!response.isTruncated || !continuationToken) {
			break;
		}
	} while (true);

	const base = baseFolder ? (baseFolder.endsWith('/') ? baseFolder : `${baseFolder}/`) : '';

	const folders = collected.map((key) => {
		const normalizedKey = key.endsWith('/') ? key : `${key}/`;
		return {
			name: key.replace(base, '').replace(/\/$/, ''),
			fullPath: key,
			bucket: activeBucket,
			url: buildPublicUrl(client, normalizedKey, customDomain),
		} as IDataObject;
	});

	return limit !== undefined && !returnAll ? folders.slice(0, limit) : folders;
}

/**
 * 创建空文件夹占位对象 / Create folder placeholder object.
 */
export async function createFolder(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	folderKey: string,
): Promise<IDataObject> {
	const activeBucket = useBucket(client, node, bucketName, credentialBucket);
	const normalized = folderKey.endsWith('/') ? folderKey : `${folderKey}/`;
	await client.put(normalized, Buffer.alloc(0));
	return { success: true, bucket: activeBucket, folderKey: normalized };
}

/**
 * 删除文件夹 / Delete folder (optionally recursive).
 */
export async function deleteFolder(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	folderKey: string,
	options: DeleteFolderOptions,
): Promise<IDataObject> {
	const activeBucket = useBucket(client, node, bucketName, credentialBucket);
	const normalized = folderKey.endsWith('/') ? folderKey : `${folderKey}/`;

	const objects = await listObjectsInternal(client, node, activeBucket, activeBucket, {
		returnAll: true,
		prefix: normalized,
	});

	if (objects.length === 0) {
		try {
			await client.delete(normalized);
		} catch (error) {
			// 兼容未显式创建占位符的文件夹 / ignore missing placeholder
			if ((error as Error).name !== 'NoSuchKeyError') {
				throw error;
			}
		}
		return { success: true, bucket: activeBucket, deleted: [] };
	}

	if (!options.recursive) {
		throw new NodeOperationError(
			node,
			'目标文件夹包含对象,请开启递归删除。',
			{ description: 'Folder is not empty; enable recursive delete to proceed.' },
		);
	}

	const keys = objects.map((obj) => obj.name);

	while (keys.length > 0) {
		const chunk = keys.splice(0, 1000);
		await client.deleteMulti(chunk, { quiet: true });
	}

	try {
		await client.delete(normalized);
	} catch (error) {
		if ((error as Error).name !== 'NoSuchKeyError') {
			throw error;
		}
	}

	return { success: true, bucket: activeBucket, deletedCount: objects.length };
}

/**
 * 删除单个文件对象 / Delete a single file object.
 */
export async function deleteFile(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	objectKey: string,
): Promise<IDataObject> {
	const activeBucket = useBucket(client, node, bucketName, credentialBucket);
	await client.delete(objectKey);
	return { success: true, bucket: activeBucket, objectKey };
}

/**
 * 复制文件对象 / Copy object between keys or buckets.
 */
export async function copyFile(
	client: OssClient,
	node: INode,
	source: { bucket?: string; key: string },
	target: { bucket?: string; key: string },
	defaultBucket?: string,
): Promise<IDataObject> {
	const destinationBucket = useBucket(client, node, target.bucket, defaultBucket);
	const options: Record<string, any> = {};
	const { bucket: sourceBucket, key: sourceKey } = source;

	if (sourceBucket && sourceBucket !== destinationBucket) {
		options.bucket = sourceBucket;
	}

	const result = await client.copy(target.key, sourceKey, options);

	return {
		success: true,
		sourceBucket: sourceBucket ?? destinationBucket,
		sourceKey,
		targetBucket: destinationBucket,
		targetKey: target.key,
		etag: result.res?.headers?.etag,
	};
}

/**
 * 上传文件对象 / Upload object content.
 */
export async function uploadFile(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	objectKey: string,
	content: Buffer,
	options: { mimeType?: string; customDomain?: string },
): Promise<IDataObject> {
	const activeBucket = useBucket(client, node, bucketName, credentialBucket);
	const normalizedKey = objectKey.replace(/^\/+/, '');

	const putOptions: Record<string, any> = {};
	if (options.mimeType) {
		putOptions.mime = options.mimeType;
	}

	const result = await client.put(normalizedKey, content, putOptions);

	return {
		success: true,
		bucket: activeBucket,
		objectKey: normalizedKey,
		etag: result.res?.headers?.etag,
		url: buildPublicUrl(client, normalizedKey, options.customDomain),
	};
}

/**
 * 下载文件对象 / Download object content.
 */
export async function downloadFile(
	client: OssClient,
	node: INode,
	bucketName: string | undefined,
	credentialBucket: string | undefined,
	objectKey: string,
	customDomain?: string,
): Promise<{ content: Buffer; meta: IDataObject }> {
	const activeBucket = useBucket(client, node, bucketName, credentialBucket);
	const result: any = await client.get(objectKey);
	return {
		content: result.content,
		meta: {
			bucket: activeBucket,
			objectKey,
			etag: result.res?.headers?.etag,
			lastModified: result.res?.headers?.['last-modified'],
			contentType: result.res?.headers?.['content-type'],
			contentLength: result.res?.headers?.['content-length'],
			url: buildPublicUrl(client, objectKey, customDomain),
		},
	};
}
