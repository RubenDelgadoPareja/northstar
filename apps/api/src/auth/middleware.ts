import type { MiddlewareHandler } from "hono";

import { verifyToken } from "./jwt.js";
import { jsonError } from "../lib/errors.js";
import type { AppEnv } from "../types.js";

/** Rejects requests without a valid bearer token; stores the user on the context. */
export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const header = c.req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const user = token ? await verifyToken(token) : null;

  if (!user) {
    return jsonError(c, 401, "UNAUTHORIZED", "A valid bearer token is required");
  }

  c.set("user", user);
  return next();
};
