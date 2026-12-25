import { expect, test } from '@playwright/test';

// What is optional can fail on its own without taking the page with it.

test('keeps the projects on the home when the font of the portrait does not arrive', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(/martian-mono.*\.woff2$/, (route) => route.abort());
  await page.goto('/#ockhamlink');

  await expect(page.locator('section.stage')).toHaveAttribute('data-ready', '', { timeout: 15_000 });
  await expect(page.getByRole('article', { name: 'OckhamLink' })).toHaveCSS('opacity', '1');
  expect(errors).toEqual([]);
});

test('goes to the home when the code of its lower parts does not arrive', async ({ page }) => {
  await page.goto('/about-this-site/');
  await page.waitForLoadState('networkidle');
  await page.route(/\/assets\/(practice|experience|field|skills-map)-[^/]*\.js$/, (route) => route.abort());
  await page.locator('header a[href="/"]').first().click();

  await expect(page).toHaveURL('/');
  await expect(page.locator('section.stage')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'This page did not load' })).toBeHidden();
});
