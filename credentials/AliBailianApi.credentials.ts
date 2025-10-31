import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class AliBailianApi implements ICredentialType {
	name = 'aliBailianApi';

	displayName = 'Aliyun Bailian API';

	documentationUrl = 'https://bailian.console.aliyun.com/?tab=api#/api/?type=model&url=2865250';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'sk-xxxxxx',
			description: 'Bearer token generated from the AliBailian console.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://dashscope.aliyuncs.com/api/v1',
			description: 'Optional override when using a custom gateway or region.',
		},
		{
			displayName: 'Timeout (ms)',
			name: 'timeout',
			type: 'number',
			default: 30000,
			description: 'Request timeout in milliseconds (defaults to 30s).',
		},
	];
}
