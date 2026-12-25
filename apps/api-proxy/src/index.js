export default {
	async fetch(request, env) {
		const url = new URL(request.url);

		const target = new URL(env.API_GATEWAY_URL);

		target.pathname = url.pathname;
		target.search = url.search;

		const proxyRequest = new Request(target.toString(), {
			method: request.method,
			headers: request.headers,
			body: request.body,
			redirect: "manual",
		});

		return await fetch(proxyRequest);
	},
};
