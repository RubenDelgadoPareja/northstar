import { Hono } from "hono";

import type { Customer } from "@northstar/api-client";
import {
  customerInputSchema,
  customerSchema,
  customerUpdateSchema,
  customersQuerySchema,
} from "@northstar/api-client";

import { requireAuth } from "../auth/middleware.js";
import type { Db } from "../db/seed.js";
import { jsonError } from "../lib/errors.js";
import type { AppEnv } from "../types.js";

export function customerRoutes(db: Db): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();
  routes.use("*", requireAuth);

  routes.get("/", (c) => {
    const parsed = customersQuerySchema.safeParse({ ...c.req.query() });
    if (!parsed.success) {
      return jsonError(c, 422, "VALIDATION_FAILED", "Invalid query parameters");
    }

    const q = parsed.data;
    const items = db.customers.filter((customer) => {
      if (q.status && customer.status !== q.status) return false;
      if (q.query) {
        const needle = q.query.toLowerCase();
        const haystack = `${customer.company} ${customer.contactName}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    const direction = q.order === "asc" ? 1 : -1;
    const sorted = [...items].sort((a, b) => {
      if (q.sort === "company") return a.company.localeCompare(b.company) * direction;
      if (q.sort === "createdAt") return a.createdAt.localeCompare(b.createdAt) * direction;
      return (a.mrr - b.mrr) * direction;
    });

    const start = (q.page - 1) * q.pageSize;

    return c.json({
      data: sorted
        .slice(start, start + q.pageSize)
        .map((customer) => customerSchema.parse(customer)),
      page: q.page,
      pageSize: q.pageSize,
      total: items.length,
    });
  });

  routes.get("/:id", (c) => {
    const found = db.customers.find((customer) => customer.id === c.req.param("id"));
    return found
      ? c.json(customerSchema.parse(found))
      : jsonError(c, 404, "NOT_FOUND", "Customer not found");
  });

  routes.post("/", async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const parsed = customerInputSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return jsonError(
        c,
        422,
        "VALIDATION_FAILED",
        issue ? `${issue.path.join(".")}: ${issue.message}` : "Invalid customer payload",
      );
    }

    const customer: Customer = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...parsed.data,
    };
    db.customers.unshift(customer);
    return c.json(customerSchema.parse(customer), 201);
  });

  routes.patch("/:id", async (c) => {
    const found = db.customers.find((customer) => customer.id === c.req.param("id"));
    if (!found) {
      return jsonError(c, 404, "NOT_FOUND", "Customer not found");
    }

    const body: unknown = await c.req.json().catch(() => null);
    const parsed = customerUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return jsonError(
        c,
        422,
        "VALIDATION_FAILED",
        issue ? `${issue.path.join(".")}: ${issue.message}` : "Invalid customer payload",
      );
    }

    Object.assign(found, parsed.data);
    return c.json(customerSchema.parse(found));
  });

  routes.delete("/:id", (c) => {
    const index = db.customers.findIndex((customer) => customer.id === c.req.param("id"));
    if (index === -1) {
      return jsonError(c, 404, "NOT_FOUND", "Customer not found");
    }
    db.customers.splice(index, 1);
    return c.json({ ok: true });
  });

  return routes;
}
