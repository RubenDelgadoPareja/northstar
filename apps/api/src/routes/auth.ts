import { Hono } from "hono";

import { loginRequestSchema, loginResponseSchema, userSchema } from "@northstar/api-client";

import { signToken } from "../auth/jwt.js";
import { requireAuth } from "../auth/middleware.js";
import { DEMO_USERS } from "../db/users.js";
import { jsonError } from "../lib/errors.js";
import type { AppEnv } from "../types.js";

export const authRoutes = new Hono<AppEnv>();

authRoutes.post("/login", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);
  const parsed = loginRequestSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(
      c,
      422,
      "VALIDATION_FAILED",
      "A valid email and a password of 8+ characters are required",
    );
  }

  const user = DEMO_USERS.find((candidate) => candidate.email === parsed.data.email);
  if (!user || user.password !== parsed.data.password) {
    return jsonError(c, 401, "UNAUTHORIZED", "Invalid email or password");
  }

  const { email, name } = user;
  const token = await signToken({ email, name });
  return c.json(loginResponseSchema.parse({ token, user: { email, name } }), 200);
});

authRoutes.get("/me", requireAuth, (c) => {
  return c.json(userSchema.parse(c.get("user")));
});
