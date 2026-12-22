import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the home is readable (CA1)', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Valdemar Carvalho, software engineer');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Valdemar Carvalho');
    await expect(page.getByText(/^Software engineer\./)).toBeVisible();
    for (const name of ['VSentinel', 'OckhamLink', 'Data Portal', 'TiaBete']) {
      await expect(page.getByRole('article', { name })).toBeVisible();
    }
  });
});

test('hydrates without errors and has no serious accessibility violations', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

  await page.goto('/', { waitUntil: 'networkidle' });
  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(errors).toEqual([]);
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
});

test('never scrolls sideways on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
