import { expect, test } from '@playwright/test';

const theme = 'html';

test('a saved theme is there from the first paint (CA2)', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator(theme)).toHaveAttribute('data-theme', 'dark');

  // Records every value the attribute has while the page loads again.
  await page.addInitScript(() => {
    const seen: (string | undefined)[] = [];
    Object.assign(window, { seen });
    const watch = () => {
      if (document.body) seen.push(document.documentElement.dataset.theme);
      requestAnimationFrame(watch);
    };
    watch();
  });
  await page.reload({ waitUntil: 'networkidle' });

  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  expect(new Set(seen)).toEqual(new Set(['dark']));
});

test('a first visit follows the system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator(theme)).toHaveAttribute('data-theme', 'dark');
});
