import type { Page } from "@playwright/test";

import { expect } from "@playwright/test";

/** Logs in with the public demo credentials and waits for the shell. */
export async function login(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}
