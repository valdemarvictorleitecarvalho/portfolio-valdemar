import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { visit } from './live';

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

  await visit(page, '.exploded-list button');
  await page.getByRole('button', { name: 'The face' }).click();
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
  await slider.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext', '12 characters per line');
  await expect.poll(ink).not.toBe(before);
});

test('each layer of the screen explains itself, and its line finds it (CA7)', async ({ page }) => {
  await page.goto('/about-this-site/');
  await visit(page, '.exploded-list button');
  for (const [i, name] of ['The lens', 'The face', 'The drawings', 'The name', 'The code'].entries()) {
    await page.getByRole('button', { name }).click();
    await expect(page.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.exploded-list li > div:visible')).toHaveCount(1);
    await expect(page.locator('.exploded-list li').nth(i).locator('p')).toBeInViewport({ ratio: 1 });
    // The upper left corner is the one most to the left, once the layer lies down.
    const apart = await page.evaluate((position) => {
      const wire = document.querySelectorAll('.exploded-wire')[position]?.getBoundingClientRect();
      const layer = [...document.querySelectorAll('.layer')].reverse()[position]?.getBoundingClientRect();
      return Math.abs((wire?.right ?? 0) - (layer?.left ?? 1000));
    }, i);
    expect(apart).toBeLessThan(3);
  }
});

test('the screen comes apart by dragging too', async ({ page }) => {
  await page.goto('/about-this-site/');
  await visit(page, '.exploded-list button');
  const open = () =>
    page
      .locator('.exploded-solid')
      .evaluate((solid) => Number(getComputedStyle(solid).getPropertyValue('--open')));
  expect(await open()).toBe(0);
  const box = await page.locator('.exploded-view').boundingBox();
  if (!box) throw new Error('The screen is not on the page');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - 200, { steps: 4 });
  await page.mouse.up();
  expect(await open()).toBeGreaterThan(0.4);
});

for (const [width, height] of [
  [320, 640],
  [820, 1180],
  [1366, 640],
] as const) {
  test(`every text of the page about the site is on it, ${width} by ${height} (CA7)`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height } });
    for (const address of ['/about-this-site/', '/pt-br/about-this-site/', '/es/about-this-site/']) {
      await page.goto(address);
      await expect(page.locator('.exploded-list li > div:visible')).toHaveCount(5);
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const title = await page.locator('h1').evaluate((element) => element.scrollWidth - element.clientWidth);
      expect([address, sideways, title]).toEqual([address, 0, 0]);
    }
    await page.close();
  });
}

for (const address of ['/about-this-site/', '/nothing/']) {
  test(`${address} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(address, { waitUntil: 'networkidle' });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the page about the site is finished and readable (CA7)', async ({ page }) => {
    await page.goto('/about-this-site/');
    await expect(page.locator('.exploded-list li > div:visible')).toHaveCount(5);
    await expect(page.getByRole('link', { name: 'the decisions' })).toBeVisible();
  });

  test('an unknown address still has a way out', async ({ page }) => {
    await page.goto('/nothing/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page was never drawn');
    await expect(page.getByRole('link', { name: 'Go to the start' })).toBeVisible();
  });
});
