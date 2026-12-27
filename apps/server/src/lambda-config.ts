import { createRequire } from "node:module";
import { z } from "zod";

const config = z.object({
	DATABASE_URL: z.string().min(1),
	BETTER_AUTH_SECRET: z.string().min(32),
	BETTER_AUTH_URL: z.url(),
	CORS_ORIGIN: z.url(),
});

const database = z.object({
	host: z
		.string()
		.regex(
			/^[a-z0-9-]+\.cluster-[a-z0-9]+\.ap-southeast-2\.rds\.amazonaws\.com$/u
		),
	port: z.coerce.number().int().min(5432).max(5432),
	username: z.literal("admin_staging_app"),
	dbname: z.literal("admin_staging"),
	password: z.string().min(1),
});
const auth = config.pick({ BETTER_AUTH_SECRET: true });

type ReadSecret = (id: string) => Promise<unknown>;

// AWS Lambda Node.js 24 provides SDK v3. Production never loads this module.
function runtimeReader(): ReadSecret {
	const { SecretsManagerClient, GetSecretValueCommand } = createRequire(
		import.meta.url
	)("@aws-sdk/client-secrets-manager");
	const client = new SecretsManagerClient({});
	return async (SecretId) => {
		const result = await client.send(new GetSecretValueCommand({ SecretId }));
		if (typeof result.SecretString !== "string") {
			throw new Error("Expected a JSON string secret");
		}
		return JSON.parse(result.SecretString);
	};
}

const prefix =
	"arn:aws:secretsmanager:ap-southeast-2:322405785402:secret:admin/staging/";
function checkArn(value: string | undefined, path: string) {
	const start = prefix + path + "-";
	if (
		!value?.startsWith(start) ||
		!/^[A-Za-z0-9]{6}$/u.test(value.slice(start.length))
	) {
		throw new Error("Invalid staging ARN for " + path);
	}
	return value;
}

export async function loadLambdaConfig(
	env: NodeJS.ProcessEnv,
	reader?: ReadSecret
) {
	if (env.APP_ENV !== "staging") {
		if (
			(env.APP_ENV && env.APP_ENV !== "production") ||
			env.AWS_LAMBDA_FUNCTION_NAME === "admin-staging-api" ||
			env.DATABASE_SECRET_ARN ||
			env.BETTER_AUTH_SECRET_ARN
		) {
			throw new Error("Inconsistent Lambda environment");
		}
		return config.parse(env);
	}
	if (env.AWS_LAMBDA_FUNCTION_NAME === "admin-api") {
		throw new Error("Staging configuration on production Lambda");
	}
	const dbId = checkArn(env.DATABASE_SECRET_ARN, "database/app1");
	const authId = checkArn(env.BETTER_AUTH_SECRET_ARN, "auth/better-auth");
	try {
		const read = reader ?? runtimeReader();
		const [dbValue, authValue] = await Promise.all([read(dbId), read(authId)]);
		const db = database.parse(dbValue);
		const url = new URL(
			"postgresql://" +
				db.host +
				":" +
				db.port +
				"/" +
				db.dbname +
				"?sslmode=verify-full"
		);
		url.username = db.username;
		url.password = encodeURIComponent(db.password);
		return config.parse({
			DATABASE_URL: url.href,
			BETTER_AUTH_SECRET: auth.parse(authValue).BETTER_AUTH_SECRET,
			BETTER_AUTH_URL: env.BETTER_AUTH_URL,
			CORS_ORIGIN: env.CORS_ORIGIN,
		});
	} catch {
		// Do not expose raw JSON, credentials or validation payloads in CloudWatch.
		throw new Error(
			"Staging Lambda configuration failed; check Secrets Manager access and secret schemas"
		);
	}
}
