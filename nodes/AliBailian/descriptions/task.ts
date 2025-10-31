import type { INodeProperties } from 'n8n-workflow';

/**
 * 任务操作列表
 * 目前仅支持“获取任务状态”操作。
 * 用于 n8n 节点 UI 下拉菜单。
 */
export const taskOperations: INodeProperties[] = [
	{
		displayName: 'Operation | 操作', // 操作名称(UI显示)
		name: 'operation', // 参数名,复用主操作下拉
		type: 'options', // 类型：选项
		noDataExpression: true, // 无数据表达式优化
		options: [
			{
				name: 'Task Status Query | 任务状态查询', // 选项显示名
				value: 'getStatus', // 选项值
				action: 'Check task status | 查询任务状态', // n8n 操作标签
				description: 'Fetch the current status of an Aliyun Bailian task ID | 查询指定任务 ID 的当前状态', // 选项描述
			},
		],
		default: 'getStatus', // 默认选中项
		displayOptions: {
			show: {
				resource: ['task'], // 仅当 resource=task 时显示
			},
		},
	},
	{
		// 兼容旧版节点保存的 taskOperation 字段
		displayName: 'Legacy Task Operation',
		name: 'taskOperation',
		type: 'hidden',
		default: 'getStatus',
		displayOptions: {
			show: {
				resource: ['task'],
			},
		},
	},
];

/**
 * 任务操作相关字段定义
 * 每个字段对应 n8n 节点参数,控制任务查询行为。
 */
export const taskFields: INodeProperties[] = [
	{
		displayName: 'Task ID | 任务 ID', // 任务 ID(必填)
		name: 'taskId', // 参数名
		type: 'string', // 类型：字符串
		required: true, // 必填项
		description: 'Value returned under output.task_id from a creation request | 填写创建任务时返回的 output.task_id', // 说明：需填写创建任务时返回的 task_id
		default: '',
		displayOptions: {
			show: {
				resource: ['task'],
				operation: ['getStatus'], // 仅“获取状态”操作时显示
			},
		},
	},
	{
		displayName: 'Wait for Completion | 等待任务完成', // 是否等待任务完成
		name: 'taskWaitForCompletion',
		type: 'boolean',
		default: false,
		description:
			'Whether to poll until the task finishes. Disable to return the latest snapshot immediately | 是否轮询直到任务完成,关闭则立即返回当前状态', // true：轮询直到任务完成；false：立即返回当前状态
		displayOptions: {
			show: {
				resource: ['task'],
				operation: ['getStatus'],
			},
		},
	},
	{
		displayName: 'Poll Interval (MS) | 轮询间隔 (毫秒)', // 轮询间隔(毫秒)
		name: 'taskPollInterval',
		type: 'number',
		default: 2000,
		typeOptions: {
			minValue: 500, // 最小 500ms
			maxValue: 10000, // 最大 10000ms
		},
		description: 'Delay between polling attempts while waiting | 轮询等待时每次请求的间隔', // 轮询等待时每次请求的间隔
		displayOptions: {
			show: {
				resource: ['task'],
				operation: ['getStatus'],
				taskWaitForCompletion: [true],
			},
		},
	},
	{
		displayName: 'Max Wait (Seconds) | 最大等待时间 (秒)', //
		name: 'taskMaxWaitSeconds',
		type: 'number',
		default: 600,
		typeOptions: {
			minValue: 30, // ??С 30 ??
			maxValue: 3600, // ??? 3600 ??
		},
		description: 'Stop polling after this many seconds | 超过该秒数后停止轮询', //
		displayOptions: {
			show: {
				resource: ['task'],
				operation: ['getStatus'],
				taskWaitForCompletion: [true],
			},
		},
	},
];
