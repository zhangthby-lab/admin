import type { Session } from "@my-better-t-app-1/auth";
import type { Database } from "@my-better-t-app-1/db";

export type Context = {
  session: Session | null;
  db: Database;
};
