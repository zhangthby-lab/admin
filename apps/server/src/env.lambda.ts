import { loadLambdaConfig } from "./lambda-config";

// ESM initialization runs once per execution environment, before Prisma and Better Auth.
export const ENV = await loadLambdaConfig(process.env);
