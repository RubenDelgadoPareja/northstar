/**
 * Token persistence for the Next.js app: a cookie shared by the server
 * (proxy guard + RSC data loading) and the client islands. Not httpOnly by
 * design: client-side mutations need to read it, and this API is simulated.
 */
export const TOKEN_COOKIE = "ns-token";

export function setTokenCookie(token: string): void {
  document.cookie = `${TOKEN_COOKIE}=${token}; path=/; max-age=86400; samesite=lax`;
}

export function clearTokenCookie(): void {
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0`;
}

/** Browser-side read (client islands). */
export function getBrowserToken(): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${TOKEN_COOKIE}=([^;]*)`));
  return match?.[1] ?? null;
}

export function browserHasToken(): boolean {
  return getBrowserToken() !== null;
}
