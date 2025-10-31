import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class AliyunOssApi implements ICredentialType {
	name = 'aliyunOssApi';

	displayName = 'Aliyun OSS API';

	documentationUrl = 'https://www.alibabacloud.com/help/en/object-storage-service/latest/getting-started';

	properties: INodeProperties[] = [
		{
			displayName: 'Access Key ID',
			name: 'ossAccessKeyId',
			type: 'string',
			default: '',
			required: true,
			description: 'OSS AccessKeyId for Aliyun operations. | 阿里云 OSS AccessKeyId。',
		},
		{
			displayName: 'Access Key Secret',
			name: 'ossAccessKeySecret',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'OSS AccessKeySecret for Aliyun operations. | 阿里云 OSS AccessKeySecret。',
		},
		{
			displayName: 'Security Token',
			name: 'ossSecurityToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Optional STS token if temporary credentials are used. | 可选 STS Token(若使用临时凭据)。',
		},
		{
			displayName: 'Endpoint',
			name: 'ossEndpoint',
			type: 'string',
			default: '',
			description:
				'Custom OSS Endpoint (e.g. https://oss-cn-hangzhou.aliyuncs.com). | 自定义 OSS Endpoint(例如 https://oss-cn-hangzhou.aliyuncs.com)。',
		},
		{
			displayName: 'Region',
			name: 'ossRegion',
			type: 'string',
			default: '',
			description: 'If not set, Region is required (e.g. oss-cn-shanghai). | 若未设置 Endpoint,则需提供 Region(例如 oss-cn-shanghai)。',
		},
		{
			displayName: 'Default Bucket',
			name: 'ossBucket',
			type: 'string',
			default: '',
			description: 'Default OSS Bucket name to use, can be overridden in nodes. | 默认使用的 OSS Bucket 名称,可在节点中覆盖。',
		},
		{
			displayName: 'Use Custom Domain | 使用自定义域名',
			name: 'ossUseCustomDomain',
			type: 'boolean',
			default: false,
			description:
				'Whether to replace the default OSS endpoint with a custom domain when generating object URLs. | 是否使用自定义域名替换默认 OSS 域名。',
		},
		{
			displayName: 'Custom Domain | 自定义域名',
			name: 'ossCustomDomain',
			type: 'string',
			default: '',
			placeholder: 'https://assets.example.com',
			description:
				'Custom domain bound to the bucket (including protocol), e.g. https://assets.example.com. | 绑定到 Bucket 的自定义域名(需包含协议,如 https://assets.example.com)。',
			displayOptions: {
				show: {
					ossUseCustomDomain: [true],
				},
			},
		},
		{
			displayName: 'Timeout (ms)',
			name: 'ossTimeout',
			type: 'number',
			default: 60000,
			description: 'Timeout for OSS requests in milliseconds. | OSS 请求超时时间(毫秒)。',
		},
	];
}
