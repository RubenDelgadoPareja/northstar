import { Hono } from "hono";
import { cors } from "hono/cors";

import { createDb } from "./db/seed.js";
import { jsonError } from "./lib/errors.js";
import { authRoutes } from "./routes/auth.js";
import { customerRoutes } from "./routes/customers.js";
import { metricsRoutes } from "./routes/metrics.js";
import type { AppEnv } from "./types.js";

/** CORS allows local dev servers and any Vercel preview/production domain. */
const ALLOWED_ORIGINS = [/^https?:\/\/localhost(:\d+)?$/, /\.vercel\.app$/];

function corsOrigin(origin: string): string {
  return ALLOWED_ORIGINS.some((pattern) => pattern.test(origin)) ? origin : "";
}

/**
 * Composes the full API app. Tests inject their own Db instance so every
 * test starts from the same deterministic dataset.
 */
export function createApp(db = createDb()): Hono<AppEnv> {
  const app = new Hono<AppEnv>();

  app.use(
    "*",
    cors({
      origin: corsOrigin,
      allowHeaders: ["authorization", "content-type"],
      maxAge: 86_400,
    }),
  );

  app.get("/health", (c) => c.json({ ok: true }));

  app.route("/auth", authRoutes);
  app.route("/customers", customerRoutes(db));
  app.route("/metrics", metricsRoutes(db));

  app.onError((err, c) => {
    console.error("Unhandled error", err);
    return jsonError(c, 500, "INTERNAL", "Unexpected server error");
  });
  app.notFound((c) => jsonError(c, 404, "NOT_FOUND", "Route not found"));

  return app;
}

// Vercel's Hono preset picks this file as its entrypoint and serves `/` from
// it, so it needs a default export. Every other path goes to api/index.mjs.
export default createApp();
