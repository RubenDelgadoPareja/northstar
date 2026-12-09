/**
 * Token persistence. localStorage is a deliberate, documented trade-off for
 * this showcase (same decision as the React app — see the ADRs).
 */
const TOKEN_KEY = 'ns-token';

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
