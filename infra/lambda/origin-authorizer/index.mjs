import { timingSafeEqual } from "node:crypto";
import {
	GetSecretValueCommand,
	SecretsManagerClient,
} from "@aws-sdk/client-secrets-manager";

// Secrets Manager 客户端
const client = new SecretsManagerClient({
	maxAttempts: 2,
});

// 环境配置
const SECRET_ID = process.env.ORIGIN_SECRET_ID;

const CACHE_TTL = Number(process.env.SECRET_CACHE_TTL_MS ?? "300000");

// 密钥缓存
let cachedSecrets = null;
let cacheExpiresAt = 0;

// 检查密钥格式
function isValidSecret(value) {
	return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

// 从 Secrets Manager 获取密钥
async function getOriginSecrets() {
	// 缓存有效，直接复用
	if (cachedSecrets && Date.now() < cacheExpiresAt) {
		return cachedSecrets;
	}

	// 校验环境配置
	if (!(SECRET_ID && Number.isSafeInteger(CACHE_TTL)) || CACHE_TTL < 0) {
		throw new Error("Invalid configuration");
	}

	const command = new GetSecretValueCommand({
		SecretId: SECRET_ID,
		VersionStage: "AWSCURRENT",
	});

	const response = await client.send(command);

	if (!response.SecretString) {
		throw new Error("Secret unavailable");
	}

	const data = JSON.parse(response.SecretString);

	const current = data.ORIGIN_VERIFY_SECRET;
	const next = data.ORIGIN_VERIFY_SECRET_NEXT;

	// 当前密钥必须存在且格式正确
	if (!isValidSecret(current)) {
		throw new Error("Invalid current secret");
	}

	// 新密钥允许不存在，但如果配置了就必须合法
	if (next !== undefined && !isValidSecret(next)) {
		throw new Error("Invalid next secret");
	}

	// 拒绝重复配置相同密钥
	if (next !== undefined && current === next) {
		throw new Error("Duplicate rotation secret");
	}

	// 更新缓存
	cachedSecrets = {
		current,
		next: next ?? null,
	};

	cacheExpiresAt = Date.now() + CACHE_TTL;

	// 只记录轮换状态，不输出密钥
	console.info("Origin secrets loaded", {
		rotationEnabled: Boolean(next),
	});

	return cachedSecrets;
}

// 恒定时间比较
function compareSecret(provided, expected) {
	const providedBuffer = Buffer.from(provided, "hex");
	const expectedBuffer = Buffer.from(expected, "hex");

	return timingSafeEqual(providedBuffer, expectedBuffer);
}

// Lambda Authorizer 入口
export const handler = async (event) => {
	try {
		const headers = event?.headers ?? {};

		const providedSecret =
			headers["x-origin-verify"] ?? headers["X-Origin-Verify"];

		// 密钥不存在或格式错误
		if (!isValidSecret(providedSecret)) {
			return {
				isAuthorized: false,
			};
		}

		// 获取当前密钥和轮换密钥
		const { current, next } = await getOriginSecrets();

		// 校验当前密钥
		const currentMatched = compareSecret(providedSecret, current);

		// 校验轮换密钥
		const nextMatched = next ? compareSecret(providedSecret, next) : false;

		// 任一密钥匹配即可放行
		const authorized = currentMatched || nextMatched;

		// 仅在轮换期间记录匹配的是哪个槽位
		if (authorized && next) {
			console.info("Origin rotation verification", {
				matchedSlot: nextMatched ? "next" : "current",
			});
		}

		return {
			isAuthorized: authorized,
		};
	} catch (error) {
		console.error("Origin authorization failed", {
			errorType: error?.name ?? "UnknownError",
			requestId: event?.requestContext?.requestId,
		});

		// 认证失败时默认拒绝
		return {
			isAuthorized: false,
		};
	}
};
