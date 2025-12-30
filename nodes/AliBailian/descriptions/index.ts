import type { INodeProperties } from 'n8n-workflow';
import { audioFields, audioOperations } from './audio';
import { imageFields, imageOperations } from './image';
import { videoFields, videoOperations } from './video';
import { taskFields, taskOperations } from './task';
import { visionFields, visionOperations } from './vision';
export const aliBailianProperties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Audio', value: 'audio' },
			{ name: 'Image', value: 'image' },
			{ name: 'Video', value: 'video' },
			{ name: 'Task', value: 'task' },
			{ name: 'Vision', value: 'vision' },
		],
		default: 'task',
	},
	...audioOperations,
	...audioFields,
	...imageOperations,
	...imageFields,
	...videoOperations,
	...videoFields,
	...taskOperations,
	...taskFields,
	...visionOperations,
	...visionFields,
];
