import type { IDataObject, INode } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import type { ClientOptions } from 'ali-oss';
import type { OssClient } from './loader';
import { loadOssModule } from './loader';

export interface AliyunOssCredentialFields extends IDataObject {
	ossAccessKeyId?: string;
	ossAccessKeySecret?: string;
	ossSecurityToken?: string;
	ossEndpoint?: string;
	ossRegion?: string;
	ossBucket?: string;
	ossTimeout?: number;
	ossUseCustomDomain?: boolean;
	ossCustomDomain?: string;
}

/**
 * 构建 OSS 客户端配置 / Build OSS client configuration.
 */
function buildOssOptions(fields: AliyunOssCredentialFields, node: INode): ClientOptions {
	const accessKeyId = fields.ossAccessKeyId;
	const accessKeySecret = fields.ossAccessKeySecret;

	if (!accessKeyId || !accessKeySecret) {
		throw new NodeOperationError(
			node,
			'未在凭据中配置 OSS AccessKeyId/AccessKeySecret。',
			{ description: 'OSS access key id/secret is required in credentials.' },
		);
	}

	const endpoint = fields.ossEndpoint;
	const region = fields.ossRegion;

	if (!endpoint && !region) {
		throw new NodeOperationError(
			node,
			'请在凭据中配置 OSS Endpoint 或 Region。',
			{ description: 'Either endpoint or region must be provided for OSS client.' },
		);
	}

	const options: ClientOptions = {
		accessKeyId,
		accessKeySecret,
		timeout: fields.ossTimeout,
	};

	if (endpoint) {
		options.endpoint = endpoint;
	} else if (region) {
		options.region = region;
	}

	if (fields.ossSecurityToken) {
		options.stsToken = fields.ossSecurityToken;
	}

	if (fields.ossBucket) {
		options.bucket = fields.ossBucket;
	}

	return options;
}

/**
 * 创建 OSS 客户端实例 / Create OSS client instance.
 */
export function createOssClient(credentials: IDataObject, node: INode): OssClient {
	const OssConstructor = loadOssModule();
	const options = buildOssOptions(credentials as AliyunOssCredentialFields, node);
	return new OssConstructor(options);
}

/**
 * 切换 Bucket 并返回实际使用的名称 / Switch active bucket and return resolved name.
 */
export function useBucket(
	client: OssClient,
	node: INode,
	bucketName?: string,
	defaultBucket?: string,
): string {
	const resolvedBucket = bucketName ?? defaultBucket;

	if (!resolvedBucket) {
		throw new NodeOperationError(
			node,
			'请在节点参数或凭据中指定 OSS Bucket。',
			{ description: 'Bucket name must be provided either in node parameters or credentials.' },
		);
	}

	client.useBucket(resolvedBucket);
	return resolvedBucket;
}
