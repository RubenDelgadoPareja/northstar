import { afterEach, describe, expect, it, vi } from "vitest";

import { createApiClient } from "./client";

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

const baseUrl = "https://api.test";

afterEach(() => {
  vi.unstubAllGlobals();
});

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("createApiClient", () => {
  it("sends the bearer token on every request", async () => {
    const fetchMock = vi.fn<FetchLike>(() =>
      Promise.resolve(jsonResponse(200, { email: "demo@northstar.dev", name: "Demo User" })),
    );
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiClient({ baseUrl, getToken: () => "token-123" });
    const user = await client.me();

    expect(user.email).toBe("demo@northstar.dev");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe(`${baseUrl}/auth/me`);
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer token-123");
  });

  it("throws ApiClientError with the API's error code for API-shaped errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<FetchLike>(() =>
        Promise.resolve(jsonResponse(401, { error: { code: "UNAUTHORIZED", message: "Nope" } })),
      ),
    );

    const client = createApiClient({ baseUrl });
    await expect(client.me()).rejects.toMatchObject({
      name: "ApiClientError",
      status: 401,
      code: "UNAUTHORIZED",
      message: "Nope",
    });
  });

  it("falls back to INTERNAL for malformed error bodies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<FetchLike>(() => Promise.resolve(jsonResponse(500, { unexpected: true }))),
    );

    const client = createApiClient({ baseUrl });
    await expect(client.me()).rejects.toMatchObject({ status: 500, code: "INTERNAL" });
  });

  it("rejects success payloads that violate the contract", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<FetchLike>(() => Promise.resolve(jsonResponse(200, { nope: true }))),
    );

    const client = createApiClient({ baseUrl });
    await expect(client.me()).rejects.toThrow();
  });

  it("builds the customers URL with query defaults", async () => {
    const fetchMock = vi.fn<FetchLike>(() =>
      Promise.resolve(jsonResponse(200, { data: [], page: 1, pageSize: 20, total: 0 })),
    );
    vi.stubGlobal("fetch", fetchMock);

    const client = createApiClient({ baseUrl });
    await client.listCustomers({ query: "acme" });

    const [url] = fetchMock.mock.calls[0]!;
    expect(String(url)).toContain("/customers?");
    expect(String(url)).toContain("query=acme");
    expect(String(url)).toContain("sort=mrr");
    expect(String(url)).toContain("page=1");
  });
});
