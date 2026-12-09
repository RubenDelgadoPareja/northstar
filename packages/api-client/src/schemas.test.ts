import { describe, expect, it } from "vitest";

import { loginRequestSchema } from "./schemas/auth";
import { customerInputSchema, customersQuerySchema } from "./schemas/customer";
import { overviewSchema } from "./schemas/metrics";

describe("customerInputSchema", () => {
  it("applies defaults for status and mrr", () => {
    const parsed = customerInputSchema.parse({
      company: "Acme",
      contactName: "Ada Lovelace",
      email: "ada@acme.test",
      country: "US",
    });
    expect(parsed.status).toBe("trial");
    expect(parsed.mrr).toBe(0);
  });

  it("rejects invalid email", () => {
    const result = customerInputSchema.safeParse({
      company: "Acme",
      contactName: "Ada",
      email: "not-an-email",
      country: "US",
    });
    expect(result.success).toBe(false);
  });
});

describe("customersQuerySchema", () => {
  it("applies defaults", () => {
    const parsed = customersQuerySchema.parse({});
    expect(parsed).toMatchObject({ sort: "mrr", order: "desc", page: 1, pageSize: 20 });
  });

  it("coerces numeric query params coming from a URL", () => {
    const parsed = customersQuerySchema.parse({ page: "3", pageSize: "50" });
    expect(parsed.page).toBe(3);
    expect(parsed.pageSize).toBe(50);
  });

  it("rejects pageSize above 100", () => {
    expect(customersQuerySchema.safeParse({ pageSize: "101" }).success).toBe(false);
  });
});

describe("loginRequestSchema", () => {
  it("rejects short passwords", () => {
    expect(
      loginRequestSchema.safeParse({ email: "demo@northstar.dev", password: "short" }).success,
    ).toBe(false);
  });
});

describe("overviewSchema", () => {
  it("accepts a well-formed overview payload", () => {
    const overview = {
      kpis: { mrr: 42_000, activeCustomers: 120, churnRate: 0.05, newThisMonth: 8 },
      revenueSeries: [{ month: "2026-11", revenue: 9_000, newCustomers: 8, churned: 1 }],
      statusBreakdown: [{ status: "active", count: 120 }],
    };
    expect(overviewSchema.parse(overview)).toEqual(overview);
  });
});
