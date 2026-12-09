import { beforeEach, describe, expect, it } from "vitest";

import {
  apiErrorSchema,
  customerSchema,
  loginResponseSchema,
  overviewSchema,
  paginatedSchema,
  userSchema,
} from "@northstar/api-client";
import { DEMO_CREDENTIALS, makeCustomerInput } from "@northstar/test-utils";

import { createApp } from "./app.js";
import { createDb } from "./db/seed.js";

const customerPageSchema = paginatedSchema(customerSchema);
const SEED_COUNT = 64;

let app: ReturnType<typeof createApp>;

beforeEach(() => {
  app = createApp(createDb());
});

async function login(): Promise<string> {
  const res = await app.request("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(DEMO_CREDENTIALS),
  });
  expect(res.status).toBe(200);
  return loginResponseSchema.parse(await res.json()).token;
}

function authed(token: string): { authorization: string } {
  return { authorization: `Bearer ${token}` };
}

describe("health", () => {
  it("exposes a public readiness endpoint", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean };
    expect(body.ok).toBe(true);
  });
});

describe("auth", () => {
  it("rejects protected routes without a token", async () => {
    const res = await app.request("/customers");
    expect(res.status).toBe(401);

    const body = apiErrorSchema.parse(await res.json());
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  it("logs in with the demo credentials and returns the current user", async () => {
    const token = await login();
    expect(typeof token).toBe("string");

    const me = await app.request("/auth/me", { headers: authed(token) });
    expect(me.status).toBe(200);
    const body = userSchema.parse(await me.json());
    expect(body.email).toBe(DEMO_CREDENTIALS.email);
  });

  it("rejects a wrong password", async () => {
    const res = await app.request("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...DEMO_CREDENTIALS, password: "wrong-password" }),
    });
    expect(res.status).toBe(401);
  });

  it("rejects a malformed login payload", async () => {
    const res = await app.request("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "not-an-email", password: "x" }),
    });
    expect(res.status).toBe(422);
  });
});

describe("customers", () => {
  it("lists customers with the default pagination", async () => {
    const token = await login();
    const res = await app.request("/customers", { headers: authed(token) });
    expect(res.status).toBe(200);

    const page = customerPageSchema.parse(await res.json());
    expect(page.page).toBe(1);
    expect(page.pageSize).toBe(20);
    expect(page.total).toBe(SEED_COUNT);
    expect(page.data).toHaveLength(20);
    expect(page.data[0]!.mrr).toBeGreaterThanOrEqual(page.data[1]!.mrr);
  });

  it("filters by a search query", async () => {
    const token = await login();
    const page = customerPageSchema.parse(
      await (await app.request("/customers", { headers: authed(token) })).json(),
    );
    const needle = page.data[0]!.company;

    const filtered = customerPageSchema.parse(
      await (
        await app.request(`/customers?query=${encodeURIComponent(needle)}`, {
          headers: authed(token),
        })
      ).json(),
    );
    expect(filtered.total).toBeGreaterThanOrEqual(1);
    expect(filtered.total).toBeLessThan(SEED_COUNT);
  });

  it("sorts by company ascending when asked", async () => {
    const token = await login();
    const page = customerPageSchema.parse(
      await (
        await app.request("/customers?sort=company&order=asc", { headers: authed(token) })
      ).json(),
    );
    const names = page.data.map((customer) => customer.company);
    for (let i = 1; i < names.length; i++) {
      expect(names[i - 1]!.localeCompare(names[i]!)).toBeLessThanOrEqual(0);
    }
  });

  it("creates, reads, updates and deletes a customer", async () => {
    const token = await login();
    const input = makeCustomerInput();

    const createdRes = await app.request("/customers", {
      method: "POST",
      headers: { ...authed(token), "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    expect(createdRes.status).toBe(201);
    const created = customerSchema.parse(await createdRes.json());
    expect(created.company).toBe(input.company);

    const readRes = await app.request(`/customers/${created.id}`, { headers: authed(token) });
    expect(readRes.status).toBe(200);

    const updatedRes = await app.request(`/customers/${created.id}`, {
      method: "PATCH",
      headers: { ...authed(token), "content-type": "application/json" },
      body: JSON.stringify({ mrr: 250, status: "active" }),
    });
    expect(updatedRes.status).toBe(200);
    const updated = customerSchema.parse(await updatedRes.json());
    expect(updated.mrr).toBe(250);
    expect(updated.status).toBe("active");

    const deletedRes = await app.request(`/customers/${created.id}`, {
      method: "DELETE",
      headers: authed(token),
    });
    expect(deletedRes.status).toBe(200);

    const goneRes = await app.request(`/customers/${created.id}`, { headers: authed(token) });
    expect(goneRes.status).toBe(404);
  });

  it("rejects an invalid create payload", async () => {
    const token = await login();
    const res = await app.request("/customers", {
      method: "POST",
      headers: { ...authed(token), "content-type": "application/json" },
      body: JSON.stringify({ ...makeCustomerInput(), email: "not-an-email" }),
    });
    expect(res.status).toBe(422);

    const body = apiErrorSchema.parse(await res.json());
    expect(body.error.code).toBe("VALIDATION_FAILED");
  });
});

describe("metrics", () => {
  it("returns a contract-valid overview", async () => {
    const token = await login();
    const res = await app.request("/metrics/overview", { headers: authed(token) });
    expect(res.status).toBe(200);

    const overview = overviewSchema.parse(await res.json());
    expect(overview.kpis.activeCustomers).toBeGreaterThan(0);
    expect(overview.revenueSeries).toHaveLength(12);
    expect(overview.statusBreakdown).toHaveLength(3);
  });
});

describe("errors", () => {
  it("returns a contract-shaped 404", async () => {
    const token = await login();
    const res = await app.request("/customers/00000000-0000-4000-8000-000000000000", {
      headers: authed(token),
    });
    expect(res.status).toBe(404);

    const body = apiErrorSchema.parse(await res.json());
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
