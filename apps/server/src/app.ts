import { trpcServer } from "@hono/trpc-server";
import { appRouter } from "@my-better-t-app-1/api/routers/index";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import { createContext } from "./context";
import { ENV } from "./env.server";
import { auth ,db} from "./services";

export const app = new Hono();

app.use(logger());
app.use(
	"/*",
	cors({
		origin: ENV.CORS_ORIGIN,
		allowMethods: ["GET", "POST", "OPTIONS"],
		allowHeaders: ["Content-Type", "Authorization"],
		credentials: true,
	})
);

app.on(["POST", "GET"], "/api/auth/*", async (c) => auth.handler(c.req.raw));

app.use(
	"/trpc/*",
	trpcServer({
		endpoint: "/trpc",
		router: appRouter,
		createContext: (_opts, context) => createContext({ context }),
	})
);

app.get("/", (c) => c.text("OK"));


app.get("/health/db", async (c) => {
  try {
    await db.$queryRaw`SELECT 1`;

    return c.json({
      success: true,
      database: "connected",
      message: "数据库连接成功",
    });
  } catch (error) {
    console.error("Database connection failed", error);

    return c.json({
      success: false,
      database: "disconnected",
    }, 500);
  }
});
export default app;