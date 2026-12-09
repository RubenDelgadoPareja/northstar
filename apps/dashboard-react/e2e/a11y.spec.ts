import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { login } from "./helpers";

/**
 * Accessibility is a quality gate, not a promise: axe must find zero
 * violations on the core journeys before this app ships.
 */
test.describe("accessibility", () => {
  test("login page has no axe violations", async ({ page }) => {
    await page.goto("/login");

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("overview page has no axe violations", async ({ page }) => {
    await login(page);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("customers page has no axe violations", async ({ page }) => {
    await login(page);
    await page.goto("/customers");

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
