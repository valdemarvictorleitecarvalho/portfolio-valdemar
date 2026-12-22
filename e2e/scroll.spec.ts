import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const project = (page: Page, name: string) => page.getByRole('article', { name });
const real = (page: Page, name: string) =>
  page.locator('.stage').getByRole('link', { name, exact: true }).locator('.sheet-real');
const opacity = (page: Page, name: string) =>
  project(page, name).evaluate((element) => Number(getComputedStyle(element).opacity));
const ready = async (page: Page, address = '/') => {
  await page.goto(address);
  await expect(page.locator('.stage')).toHaveAttribute('data-ready', '');
};

test('choosing a project takes it out of the orbit and builds its screen', async ({ page }) => {
  await ready(page);
  await page.locator('.stage').getByRole('link', { name: 'OckhamLink', exact: true }).press('Enter');

  await expect.poll(() => opacity(page, 'OckhamLink')).toBe(1);
  await expect.poll(() => opacity(page, 'VSentinel')).toBe(0);
  await expect(real(page, 'OckhamLink')).toHaveCSS('clip-path', 'none');
  await expect(page).toHaveURL(/#ockhamlink$/);
});

test('scrolling draws the screen little by little and stops wherever the visitor stops', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.95, behavior: 'instant' }));
  await page.waitForTimeout(300);

  const partly = await real(page, 'VSentinel').evaluate((element) => getComputedStyle(element).clipPath);
  expect(partly).toMatch(/^inset\(0(px)? \d/);

  const before = await page.evaluate(() => scrollY);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

test('a link to a project opens on it', async ({ page }) => {
  await ready(page, '/#tiabete');
  await expect.poll(() => opacity(page, 'TiaBete')).toBe(1);
});

test('the keyboard reaches the code of a project and brings it to the stage', async ({ page }) => {
  await ready(page);
  await page.getByRole('link', { name: 'Read the code of TiaBete' }).focus();
  await expect.poll(() => opacity(page, 'TiaBete')).toBe(1);
});

test('a project on stage has no serious accessibility violations', async ({ page }) => {
  await ready(page, '/#vsentinel');
  await expect.poll(() => opacity(page, 'VSentinel')).toBe(1);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the text of a project does not cover its screen', async ({ page }) => {
    await ready(page, '/#data-portal');
    await expect.poll(() => opacity(page, 'Data Portal')).toBe(1);

    const screen = await page
      .locator('.stage')
      .getByRole('link', { name: 'Data Portal', exact: true })
      .boundingBox();
    const text = await project(page, 'Data Portal').boundingBox();
    expect((screen?.y ?? 0) + (screen?.height ?? 0)).toBeLessThan(text?.y ?? 0);
  });
});

for (const { name, width, height } of [
  { name: 'a tablet held upright', width: 820, height: 1180 },
  { name: 'a small laptop', width: 1280, height: 640 },
  { name: 'a phone', width: 390, height: 844 },
]) {
  test(`on ${name}, the introduction stays clear of the shoulders and fits the screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await ready(page);

    const face = await page.locator('.stage canvas').boundingBox();
    const intro = await page.locator('.stage-corner[data-intro]').boundingBox();
    if (!face || !intro) throw new Error('The stage is not on the page');
    const below = intro.y > face.y + face.height * 0.95;
    const beside = intro.x + intro.width < face.x + face.width * 0.35;
    expect(below || beside).toBe(true);
    expect(intro.y + intro.height).toBeLessThanOrEqual(height);
  });
}
