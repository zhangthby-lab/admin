import assert from "node:assert/strict";
import test from "node:test";
import { loadLambdaConfig } from "./src/lambda-config.ts";

const legacy = {
	DATABASE_URL: "postgresql://localhost/legacy",
	BETTER_AUTH_SECRET: "x".repeat(48),
	BETTER_AUTH_URL: "https://api.example.org",
	CORS_ORIGIN: "https://web.example.org",
};
const prefix =
	"arn:aws:secretsmanager:ap-southeast-2:322405785402:secret:admin/staging/";
const staging = {
	...legacy,
	APP_ENV: "staging",
	NODE_ENV: "production",
	DATABASE_SECRET_ARN: prefix + "database/app1-abc123",
	BETTER_AUTH_SECRET_ARN: prefix + "auth/better-auth-def456",
};
const db = {
	host: "admin-cluster.cluster-example.ap-southeast-2.rds.amazonaws.com",
	port: 5432,
	username: "admin_staging_app",
	dbname: "admin_staging",
	password: "test%@#:/?& +%40",
};
const auth = { BETTER_AUTH_SECRET: "y".repeat(48) };
test("legacy production needs no SDK or secrets calls", async () => {
	assert.deepEqual(await loadLambdaConfig(legacy), legacy);
});
test("staging uses both secrets instead of legacy values", async () => {
	const calls = [];
	const result = await loadLambdaConfig(staging, async (id) => {
		calls.push(id);
		return id === staging.DATABASE_SECRET_ARN ? db : auth;
	});
	assert.deepEqual(calls, [
		staging.DATABASE_SECRET_ARN,
		staging.BETTER_AUTH_SECRET_ARN,
	]);
	const url = new URL(result.DATABASE_URL);
	assert.equal(decodeURIComponent(url.password), db.password);
	assert.equal(url.pathname, "/admin_staging");
	assert.equal(url.searchParams.get("sslmode"), "verify-full");
	assert.equal(result.BETTER_AUTH_SECRET, auth.BETTER_AUTH_SECRET);
});
test("wrong or missing ARN never falls back", async () => {
	for (const id of [
		undefined,
		staging.DATABASE_SECRET_ARN.replace("staging", "prod"),
	]) {
		await assert.rejects(
			loadLambdaConfig({ ...staging, DATABASE_SECRET_ARN: id }),
			/Invalid staging ARN/
		);
	}
	await assert.rejects(
		loadLambdaConfig({
			...legacy,
			AWS_LAMBDA_FUNCTION_NAME: "admin-staging-api",
		}),
		/Inconsistent/
	);
});
test("reject production database and migrator", async () => {
	for (const patch of [
		{ dbname: "admin_db" },
		{ username: "admin_staging_migrator" },
	]) {
		await assert.rejects(
			loadLambdaConfig(staging, async (id) =>
				id === staging.DATABASE_SECRET_ARN ? { ...db, ...patch } : auth
			),
			/configuration failed/
		);
	}
});
test("reader errors do not leak secret values", async () => {
	await assert.rejects(
		loadLambdaConfig(staging, async () => {
			throw new Error(db.password);
		}),
		(e) =>
			!e.message.includes(db.password) &&
			e.message.includes("configuration failed")
	);
});
