import { describe, expect, it } from "vitest";

import { clearToken, getToken, isAuthenticated, setToken } from "./token-store";

describe("auth-store", () => {
  it("stores and clears the token", () => {
    expect(getToken()).toBeNull();
    expect(isAuthenticated()).toBe(false);

    setToken("token-123");
    expect(getToken()).toBe("token-123");
    expect(isAuthenticated()).toBe(true);

    clearToken();
    expect(getToken()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });
});
