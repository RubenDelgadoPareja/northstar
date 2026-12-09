import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = [
  { path: "/", heading: "One dashboard. Three frameworks. One architecture." },
  { path: "/comparison", heading: "Same architecture, three stacks — what actually changed?" },
  { path: "/demos/react", heading: "Northstar · React" },
  { path: "/demos/angular", heading: "Northstar · Angular" },
  { path: "/demos/next", heading: "Northstar · Next.js" },
  { path: "/blog", heading: "Nothing published yet" },
];

test.describe("site", () => {
  test("every page renders with its heading", async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route.path);
      await expect(page.getByRole("heading", { name: route.heading, exact: true })).toBeVisible();
    }
  });

  test("demo cards link to all three writeups", async ({ page }) => {
    await page.goto("/");

    const hrefs = await page
      .getByRole("link", { name: "Read the writeup" })
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute("href")),
      );
    expect(hrefs).toEqual(["/demos/react", "/demos/angular", "/demos/next"]);
  });

  test("home has no axe violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("comparison has no axe violations", async ({ page }) => {
    await page.goto("/comparison");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("writeups have no axe violations", async ({ page }) => {
    for (const id of ["react", "angular", "next"]) {
      await page.goto(`/demos/${id}`);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    }
  });

  test("unknown routes render the 404 page", async ({ page }) => {
    await page.goto("/definitely-not-a-page");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });
});
