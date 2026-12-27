import proxy from "./index.js";

const STAGING_GATEWAY_HOST = "23aepqpml8.execute-api.ap-southeast-2.amazonaws.com";
const STAGING_GATEWAY_URL = `https://${STAGING_GATEWAY_HOST}`;

export default {
	async fetch(request, env) {
		if (request.method !== "GET" || new URL(request.url).pathname !== "/") {
			return new Response("Not Found", { status: 404 });
		}

		if (
			env.API_GATEWAY_HOST !== STAGING_GATEWAY_HOST ||
			(env.API_GATEWAY_URL !== STAGING_GATEWAY_URL &&
				env.API_GATEWAY_URL !== `${STAGING_GATEWAY_URL}/`)
		) {
			return Response.json({ message: "Service unavailable" }, { status: 503 });
		}

		return proxy.fetch(request, env);
	},
};
