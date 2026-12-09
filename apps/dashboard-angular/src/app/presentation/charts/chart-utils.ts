/** Reads a design token from :root so charts follow light/dark switching. */
export function cssVar(name: string): string {
  if (typeof window === 'undefined') return '#6366f1';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
