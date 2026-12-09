import type { Context } from "hono";

import type { ErrorCode } from "@northstar/api-client";
import { apiErrorSchema } from "@northstar/api-client";

import type { AppEnv } from "../types.js";

/**
 * Every error leaves the API through here, so responses always match
 * the shared contract in @northstar/api-client (validated on the way out).
 */
export function jsonError(
  c: Context<AppEnv>,
  status: 400 | 401 | 404 | 422 | 500,
  code: ErrorCode,
  message: string,
) {
  const body = apiErrorSchema.parse({ error: { code, message } });
  return c.json(body, status);
}
