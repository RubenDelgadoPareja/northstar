import type { Page } from '@playwright/test';

import { expect } from '@playwright/test';

/**
 * Logs in with the public demo credentials and waits for the shell.
 * Generous timeout: the first tests of a suite pay the cold-start cost.
 */
export async function login(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible({
    timeout: 15_000,
  });
}

/**
 * Unique-per-run entity name. The E2E suite mutates the real API, so tests
 * must never assume a clean backend — unique names make every test
 * autonomous regardless of leftovers from earlier runs.
 */
export function unique(prefix: string): string {
  return `${prefix} ${Math.random().toString(36).slice(2, 8)}`;
}
