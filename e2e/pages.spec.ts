import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('an unknown address says so, in the language it seems to be in', async ({ page }) => {
  const response = await page.goto('/pt-br/nada/por/aqui/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página nunca foi desenhada');

  await page.getByRole('link', { name: 'Ver os projetos' }).click();
  await expect(page).toHaveURL('/pt-br/#work');
  await expect(page.locator('section.stage')).toBeVisible();
});

test('the first Tab offers to skip the header', async ({ page }) => {
  await page.goto('/work/vsentinel/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to the content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#content$/);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Back to the projects' })).toBeFocused();
});

test('an unknown project is not a page', async ({ page }) => {
  await page.goto('/work/nothing/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page was never drawn');
});

test('the footer leads to how the site was made, and the face gains detail', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'How this site was made' }).click();
  await expect(page).toHaveURL('/about-this-site/');

  const slider = page.getByRole('slider', { name: 'Characters per line' });
  await expect(slider).toBeVisible();
  const ink = () =>
    page.locator('main canvas').evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height) ?? {
        data: [],
      };
      return data.filter((value, i) => i % 4 === 3 && value > 0).length;
    });
  await expect.poll(ink).toBeGreaterThan(0);
  const before = await ink();
  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', '128 characters per line');
  await expect.poll(ink).not.toBe(before);
});

for (const address of ['/about-this-site/', '/nothing/']) {
  test(`${address} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(address, { waitUntil: 'networkidle' });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('an unknown address still has a way out', async ({ page }) => {
    await page.goto('/nothing/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page was never drawn');
    await expect(page.getByRole('link', { name: 'Go to the start' })).toBeVisible();
  });
});
