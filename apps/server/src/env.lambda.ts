import { z } from "zod";

export const ENV = z
	.object({
		DATABASE_URL: z.string().min(1),
		BETTER_AUTH_SECRET: z.string().min(32),
		BETTER_AUTH_URL: z.url(),
		CORS_ORIGIN: z.url(),
	})
	.parse(process.env);
