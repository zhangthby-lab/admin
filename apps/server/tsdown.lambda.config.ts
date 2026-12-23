import { resolve } from "node:path";
import { defineConfig } from "tsdown";

export default defineConfig({
	entry: "./src/lambda.ts",
	format: "esm",
	platform: "node",
	target: "node24",

	outDir: "./dist-lambda",
	clean: true,

	alias: {
		"./env.server": resolve(process.cwd(), "src/env.lambda.ts"),
	},

	deps: {
		alwaysBundle: [/.*/u],
	},
});
