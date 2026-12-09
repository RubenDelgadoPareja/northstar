import { expect, test } from '@playwright/test';

import { login } from './helpers';

test.describe('authentication', () => {
  test('rejects invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('logs in and out with the demo credentials', async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/\/$/);

    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('protects routes when unauthenticated', async ({ page }) => {
    await page.goto('/customers');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('shows the 404 page for unknown routes', async ({ page }) => {
    await login(page);
    await page.goto('/nope/nothing');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
