import { createAuth } from "@my-better-t-app-1/auth";
import { createPrismaClient } from "@my-better-t-app-1/db";

import { ENV } from "./env.server";

export const db = createPrismaClient(ENV);
export const auth = createAuth(ENV, db);
