import type { User } from "@northstar/api-client";

/** Hono environment: every authed route can read the current user. */
export interface AppEnv {
  Variables: {
    user: User;
  };
}
