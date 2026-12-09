import { expect, test } from "@playwright/test";

import { login } from "./helpers";

test.describe("customers", () => {
  test("lists the first page of seeded customers", async ({ page }) => {
    await login(page);
    await page.goto("/customers");

    const rows = page.getByRole("row");
    await expect(rows.first()).toBeVisible();
    // Header + 20 rows (default page size).
    expect(await rows.count()).toBe(21);
  });

  test("filters by search", async ({ page }) => {
    await login(page);
    await page.goto("/customers");

    await page.getByLabel("Search").fill("Acme");
    // The deterministic seed repeats company names: four "Acme Corp" entries.
    await expect(page.getByRole("row")).toHaveCount(5);
  });

  test("sorts by company ascending", async ({ page }) => {
    await login(page);
    await page.goto("/customers");

    const companyHeader = page.getByRole("columnheader", { name: "Sort by Company" });

    await companyHeader.getByRole("button", { name: "Sort by Company" }).click();
    await expect(companyHeader).toHaveAttribute("aria-sort", "descending");

    await companyHeader.getByRole("button", { name: "Sort by Company" }).click();
    await expect(companyHeader).toHaveAttribute("aria-sort", "ascending");

    const firstCell = page.getByRole("row").nth(1).getByRole("link").first();
    await expect(firstCell).toHaveText("Acme Corp Labs");
  });

  test("creates a customer end to end", async ({ page }) => {
    await login(page);
    await page.goto("/customers");

    await page.getByRole("link", { name: "New customer" }).click();
    await page.getByLabel("Company").fill("Playwright Coffee");
    await page.getByLabel("Contact name").fill("Test Runner");
    await page.getByLabel("Email").fill("runner@playwright.coffee");
    await page.getByLabel("Country").fill("US");
    await page.getByRole("button", { name: "Create customer" }).click();

    await expect(page.getByRole("heading", { name: "Playwright Coffee" })).toBeVisible();

    await page.goto("/customers");
    await page.getByLabel("Search").fill("Playwright Coffee");
    await expect(page.getByRole("link", { name: "Playwright Coffee", exact: true })).toBeVisible();
  });

  test("deletes a customer end to end", async ({ page }) => {
    // Creates its own customer so parallel tests never share mutable state.
    await login(page);
    await page.goto("/customers");

    await page.getByRole("link", { name: "New customer" }).click();
    await page.getByLabel("Company").fill("Delete Flow Coffee");
    await page.getByLabel("Contact name").fill("To Be Removed");
    await page.getByLabel("Email").fill("remove@playwright.coffee");
    await page.getByLabel("Country").fill("US");
    await page.getByRole("button", { name: "Create customer" }).click();
    await expect(page.getByRole("heading", { name: "Delete Flow Coffee" })).toBeVisible();

    await page.getByRole("button", { name: "Delete…" }).click();
    await expect(page.getByText("Delete Delete Flow Coffee?")).toBeVisible();
    await page.getByRole("button", { name: "Delete", exact: true }).click();

    await expect(page).toHaveURL(/\/customers$/);
    await page.getByLabel("Search").fill("Delete Flow Coffee");
    await expect(page.getByText("No customers match your filters")).toBeVisible();
  });
});
