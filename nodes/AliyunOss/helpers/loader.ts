import type OSS from 'ali-oss';

export type OssConstructor = typeof OSS;
export type OssClient = InstanceType<OssConstructor>;

let cachedModule: OssConstructor | null = null;

/**
 * 延迟加载 ali-oss 模块,并在受限环境下屏蔽 address.ip() 的异常。
 * Lazily load ali-oss and guard against address.ip() failures in sandboxed environments.
 */
export function loadOssModule(): OssConstructor {
	if (cachedModule) {
		return cachedModule;
	}

	try {
		const address = require('address');
		if (address && typeof address.ip === 'function') {
			address.ip = () => '127.0.0.1';
		}
	} catch {
		// 忽略 address 加载失败,后续直接加载 SDK
	}

	const moduleLoaded: OssConstructor = require('ali-oss');
	cachedModule = moduleLoaded;
	return moduleLoaded;
}
