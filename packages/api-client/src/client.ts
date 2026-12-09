import type {
  Customer,
  CustomerInput,
  CustomerUpdate,
  CustomersQuery,
  LoginRequest,
  LoginResponse,
  Overview,
  Paginated,
  User,
} from "./schemas";
import {
  apiErrorSchema,
  customerSchema,
  customersQuerySchema,
  loginResponseSchema,
  overviewSchema,
  paginatedSchema,
  userSchema,
} from "./schemas";
import { z } from "zod";

/** Thrown for any non-2xx response, with the API's error code attached. */
export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export type ApiClientOptions = {
  /** API origin without a trailing slash, e.g. "http://localhost:8787". */
  baseUrl: string;
  /** Called before every request; return null to skip auth (login screen). */
  getToken?: () => string | null | undefined;
};

/**
 * Framework-agnostic API client. The same instance shape is wrapped by
 * TanStack Query (React), Angular signals/resources and Next.js server
 * components — only the transport is shared, the state layer is not.
 */
export function createApiClient(options: ApiClientOptions) {
  const base = options.baseUrl.replace(/\/+$/, "");
  const getToken = options.getToken;

  async function request<T>(
    path: string,
    init: RequestInit | undefined,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const headers = new Headers(init?.headers);
    if (init?.body !== undefined) headers.set("content-type", "application/json");
    const token = getToken?.();
    if (token) headers.set("authorization", `Bearer ${token}`);

    const res = await fetch(`${base}${path}`, { ...init, headers });

    if (!res.ok) {
      const body: unknown = await res.json().catch(() => null);
      const parsed = apiErrorSchema.safeParse(body);
      if (parsed.success) {
        throw new ApiClientError(res.status, parsed.data.error.code, parsed.data.error.message);
      }
      throw new ApiClientError(res.status, "INTERNAL", `Request failed with status ${res.status}`);
    }

    return schema.parse(await res.json());
  }

  function customersPath(query: Partial<CustomersQuery> = {}): string {
    const q = customersQuerySchema.parse(query);
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(q)) {
      if (value !== undefined) params.set(key, String(value));
    }
    return `/customers?${params.toString()}`;
  }

  return {
    login(input: LoginRequest): Promise<LoginResponse> {
      return request(
        "/auth/login",
        { method: "POST", body: JSON.stringify(input) },
        loginResponseSchema,
      );
    },
    me(): Promise<User> {
      return request("/auth/me", undefined, userSchema);
    },
    overview(): Promise<Overview> {
      return request("/metrics/overview", undefined, overviewSchema);
    },
    listCustomers(query: Partial<CustomersQuery> = {}): Promise<Paginated<Customer>> {
      return request(customersPath(query), undefined, paginatedSchema(customerSchema));
    },
    getCustomer(id: string): Promise<Customer> {
      return request(`/customers/${id}`, undefined, customerSchema);
    },
    createCustomer(input: CustomerInput): Promise<Customer> {
      return request("/customers", { method: "POST", body: JSON.stringify(input) }, customerSchema);
    },
    updateCustomer(id: string, input: CustomerUpdate): Promise<Customer> {
      return request(
        `/customers/${id}`,
        { method: "PATCH", body: JSON.stringify(input) },
        customerSchema,
      );
    },
    deleteCustomer(id: string): Promise<{ ok: boolean }> {
      return request(`/customers/${id}`, { method: "DELETE" }, z.object({ ok: z.boolean() }));
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
