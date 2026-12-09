import type { Customer, CustomerInput, LoginRequest } from "@northstar/api-client";

/**
 * Demo credentials accepted by the Northstar API in every environment
 * (see apps/api/README.md). Shared so every app's tests log in the same way.
 */
export const DEMO_CREDENTIALS: LoginRequest = {
  email: "demo@northstar.dev",
  password: "northstar-demo",
};

const customerDefaults: Customer = {
  id: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  company: "Acme Corp",
  contactName: "Ada Lovelace",
  email: "ada@acme.test",
  country: "US",
  status: "active",
  mrr: 499,
  createdAt: "2026-01-15T10:00:00.000Z",
};

/** Deterministic customer fixture with optional overrides. */
export function makeCustomer(overrides: Partial<Customer> = {}): Customer {
  return { ...customerDefaults, ...overrides };
}

const customerInputDefaults: CustomerInput = {
  company: "New Co",
  contactName: "Grace Hopper",
  email: "grace@newco.test",
  country: "US",
  status: "trial",
  mrr: 0,
};

/** Deterministic customer-create payload with optional overrides. */
export function makeCustomerInput(overrides: Partial<CustomerInput> = {}): CustomerInput {
  return { ...customerInputDefaults, ...overrides };
}
