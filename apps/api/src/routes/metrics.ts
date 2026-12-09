import { Hono } from "hono";

import { overviewSchema } from "@northstar/api-client";

import { requireAuth } from "../auth/middleware.js";
import { getOverview } from "../db/seed.js";
import type { Db } from "../db/seed.js";
import type { AppEnv } from "../types.js";

export function metricsRoutes(db: Db): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();
  routes.use("*", requireAuth);

  routes.get("/overview", (c) => c.json(overviewSchema.parse(getOverview(db.customers))));

  return routes;
}
