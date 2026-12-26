export default {
	async fetch(request, env) {
		// 1. 检查必要的环境变量
		if (
			!(env.API_GATEWAY_URL && env.API_GATEWAY_HOST && env.ORIGIN_VERIFY_SECRET)
		) {
			return Response.json({ message: "Service unavailable" }, { status: 503 });
		}

		// 2. 获取客户端请求地址
		const url = new URL(request.url);

		// 3. 获取 AWS API Gateway 地址
		const target = new URL(env.API_GATEWAY_URL);

		// 4. 校验源站协议和主机名
		if (target.protocol !== "https:" || target.host !== env.API_GATEWAY_HOST) {
			return Response.json({ message: "Service unavailable" }, { status: 503 });
		}

		// 5. 保留原始请求路径和查询参数
		target.pathname = url.pathname;
		target.search = url.search;

		// 6. 复制客户端请求头
		const headers = new Headers(request.headers);

		// 7. 添加源站认证凭证，覆盖客户端同名请求头
		headers.set("X-Origin-Verify", env.ORIGIN_VERIFY_SECRET);

		// 8. 构建代理请求
		const proxyRequest = new Request(target.toString(), {
			method: request.method,
			headers,
			body: request.body,
			redirect: "manual",
		});

		// 9. 转发请求至 AWS API Gateway
		return await fetch(proxyRequest);
	},
};
