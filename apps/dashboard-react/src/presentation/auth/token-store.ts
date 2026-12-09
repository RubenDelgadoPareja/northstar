const TOKEN_KEY = "ns-token";

/**
 * Token persistence. localStorage is a deliberate, documented trade-off for
 * this showcase (no refresh-token flow to protect; the API is simulated).
 * A production app would weigh sessionStorage / httpOnly cookies.
 */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return getToken() !== null;
}
