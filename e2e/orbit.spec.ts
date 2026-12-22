import { expect, type Page, test } from '@playwright/test';

const names = ['VSentinel', 'OckhamLink', 'Data Portal', 'TiaBete'];
const sheet = (page: Page, name: string) => page.locator('.stage').getByRole('link', { name, exact: true });
const centre = async (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  });
const ready = async (page: Page) => {
  await page.goto('/');
  await expect(page.locator('.stage')).toHaveAttribute('data-ready', '');
};

test('projects pass behind and in front of the head', async ({ page }) => {
  await ready(page);
  const layers = await page.locator('.stage').evaluate((stage) => {
    const layer = (element: Element | null) => Number(element && getComputedStyle(element).zIndex);
    const head = layer(stage.querySelector('canvas'));
    const sheets = [...stage.querySelectorAll('.sheet')].map(layer);
    return { behind: sheets.filter((z) => z < head).length, before: sheets.filter((z) => z > head).length };
  });

  expect(layers.behind).toBeGreaterThan(1);
  expect(layers.before).toBeGreaterThan(1);
});

test('dragging spins the orbit and does not open a project', async ({ page }) => {
  await ready(page);
  const place = async () => (await sheet(page, 'OckhamLink').boundingBox())?.x ?? 0;
  const start = await place();

  await page.mouse.move(200, 480);
  await page.mouse.down();
  await page.mouse.move(520, 490, { steps: 8 });
  await page.mouse.up();

  expect(Math.abs((await place()) - start)).toBeGreaterThan(100);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('with the keyboard, the lens goes to each project in order and Enter opens it (CA13)', async ({
  page,
}) => {
  await ready(page);
  await page.getByRole('button', { name: 'Switch to dark theme' }).focus();

  for (const name of names) {
    await page.keyboard.press('Tab');
    await expect(sheet(page, name)).toBeFocused();
    await expect
      .poll(async () => {
        const box = await sheet(page, name).boundingBox();
        const lens = await centre(page, '.stage-lens');
        return Math.hypot(
          lens.x - (box?.x ?? 0) - (box?.width ?? 0) / 2,
          lens.y - (box?.y ?? 0) - (box?.height ?? 0) / 2,
        );
      })
      .toBeLessThan(30);
  }

  await page.keyboard.press('Enter');
  await expect(page.getByRole('article', { name: 'TiaBete' })).toBeInViewport();
});

test('the lens shows the real screen of a project', async ({ page }) => {
  await ready(page);
  await sheet(page, 'VSentinel').focus();
  await page.waitForTimeout(700);

  const opening = await sheet(page, 'VSentinel')
    .locator('.sheet-real')
    .evaluate((element) => getComputedStyle(element).clipPath);
  const [, x = 0, y = 0] = opening.match(/ellipse\(.* at ([\d.-]+)px ([\d.-]+)px\)/)?.map(Number) ?? [];
  // The sheet is 640 by 400, and the lens is on its centre.
  expect(Math.abs(x - 320)).toBeLessThan(40);
  expect(Math.abs(y - 200)).toBeLessThan(40);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('there is no orbit, only the list (CA5)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.sheet')).toHaveCount(0);
    for (const name of names) await expect(page.getByRole('article', { name })).toBeVisible();
  });
});
