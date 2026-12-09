import { expect, test } from '@playwright/test';

import { login, unique } from './helpers';

test.describe('customers', () => {
  test('lists the first page of seeded customers', async ({ page }) => {
    await login(page);
    await page.goto('/customers');

    const rows = page.getByRole('row');
    await expect(rows.first()).toBeVisible();
    // Header + 20 rows (default page size).
    await expect(rows).toHaveCount(21, { timeout: 10_000 });
  });

  test('filters by search', async ({ page }) => {
    await login(page);
    await page.goto('/customers');

    await page.getByLabel('Search').fill('Acme');
    // The deterministic seed repeats company names: four "Acme Corp" entries.
    await expect(page.getByRole('row')).toHaveCount(5);
  });

  test('sorts by company ascending', async ({ page }) => {
    await login(page);
    await page.goto('/customers');

    const companyHeader = page.getByRole('columnheader', { name: 'Sort by Company' });

    await companyHeader.getByRole('button', { name: 'Sort by Company' }).click();
    await expect(companyHeader).toHaveAttribute('aria-sort', 'descending');

    await companyHeader.getByRole('button', { name: 'Sort by Company' }).click();
    await expect(companyHeader).toHaveAttribute('aria-sort', 'ascending');

    const firstCell = page.getByRole('row').nth(1).getByRole('link').first();
    await expect(firstCell).toHaveText('Acme Corp Labs');
  });

  test('creates a customer end to end', async ({ page }) => {
    const company = unique('Playwright Coffee');
    await login(page);
    await page.goto('/customers');

    await page.getByRole('link', { name: 'New customer' }).click();
    // Wait for the route before filling: a SPA click resolves before the
    // new page mounts, and the old page has other "Company"-labelled bits.
    await expect(page).toHaveURL(/\/customers\/new$/);
    await page.getByLabel('Company', { exact: true }).fill(company);
    await page.getByLabel('Contact name', { exact: true }).fill('Test Runner');
    await page.getByLabel('Email', { exact: true }).fill('runner@playwright.coffee');
    await page.getByLabel('Country', { exact: true }).fill('US');
    await page.getByRole('button', { name: 'Create customer' }).click();

    await expect(page.getByRole('heading', { name: company })).toBeVisible();

    await page.goto('/customers');
    await page.getByLabel('Search').fill(company);
    await expect(page.getByRole('link', { name: company, exact: true })).toBeVisible();
  });

  test('deletes an active paying customer after confirmation', async ({ page }) => {
    // Creates its own customer so parallel tests never share mutable state.
    const company = unique('Delete Flow Coffee');
    await login(page);
    await page.goto('/customers');

    await page.getByRole('link', { name: 'New customer' }).click();
    await expect(page).toHaveURL(/\/customers\/new$/);
    await page.getByLabel('Company', { exact: true }).fill(company);
    await page.getByLabel('Contact name', { exact: true }).fill('To Be Removed');
    await page.getByLabel('Email', { exact: true }).fill('remove@playwright.coffee');
    await page.getByLabel('Country', { exact: true }).fill('US');
    await page.getByLabel('Status', { exact: true }).selectOption('active');
    await page.getByLabel('MRR (USD)').fill('500');
    await page.getByRole('button', { name: 'Create customer' }).click();
    await expect(page.getByRole('heading', { name: company })).toBeVisible();

    // Domain rule: a paying active customer cannot be deleted without asking.
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText(`Delete ${company}?`)).toBeVisible();

    await page.getByRole('button', { name: 'Yes, delete' }).click();
    await expect(page).toHaveURL(/\/customers$/);

    await page.getByLabel('Search').fill(company);
    await expect(page.getByText('No customers match your filters')).toBeVisible();
  });

  test('rejects trial customers with revenue (domain rule)', async ({ page }) => {
    const company = unique('Trial Revenue Coffee');
    await login(page);
    await page.goto('/customers/new');

    await page.getByLabel('Company', { exact: true }).fill(company);
    await page.getByLabel('Contact name', { exact: true }).fill('Cannot Exist');
    await page.getByLabel('Email', { exact: true }).fill('trial@playwright.coffee');
    await page.getByLabel('Country', { exact: true }).fill('US');
    await page.getByLabel('MRR (USD)').fill('500');
    await page.getByRole('button', { name: 'Create customer' }).click();

    await expect(page.getByText(/A customer in trial cannot have revenue/)).toBeVisible();
    await expect(page).toHaveURL(/\/customers\/new$/);
  });
});
