import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import sharp from 'sharp';

const project = (page: Page, name: string) => page.getByRole('article', { name });
const real = (page: Page, name: string) =>
  page.locator('section.stage').getByRole('link', { name, exact: true }).locator('.sheet-real');
const opacity = (page: Page, name: string) =>
  project(page, name).evaluate((element) => Number(getComputedStyle(element).opacity));
const ready = async (page: Page, address = '/') => {
  await page.goto(address);
  await expect(page.locator('section.stage')).toHaveAttribute('data-ready', '', { timeout: 15_000 });
};

test('choosing a project takes it out of the orbit and builds its screen', async ({ page }) => {
  await ready(page);
  await page.locator('section.stage').getByRole('link', { name: 'OckhamLink', exact: true }).press('Enter');

  await expect.poll(() => opacity(page, 'OckhamLink')).toBe(1);
  await expect.poll(() => opacity(page, 'VSentinel')).toBe(0);
  await expect(real(page, 'OckhamLink')).toHaveCSS('clip-path', 'none');
  await expect(page).toHaveURL(/#ockhamlink$/);
});

test('scrolling draws the screen little by little and stops wherever the visitor stops', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => scrollTo(0, innerHeight * 0.95));
  await page.waitForTimeout(1200);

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

test('goes straight to a project, without showing the others on the way', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    const look = () => {
      for (const text of document.querySelectorAll('[data-project-text]')) {
        if (Number(getComputedStyle(text).opacity) > 0.05)
          seen.add(text.querySelector('h3')?.textContent ?? '');
      }
      requestAnimationFrame(look);
    };
    look();
  });
  await page.locator('section.stage').getByRole('link', { name: 'TiaBete', exact: true }).press('Enter');
  await expect.poll(() => opacity(page, 'TiaBete')).toBe(1);

  expect(await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])).toEqual([
    'TiaBete',
  ]);
});

test('the back button returns to the orbit', async ({ page }) => {
  await ready(page);
  await page.locator('section.stage').getByRole('link', { name: 'Data Portal', exact: true }).press('Enter');
  await expect.poll(() => opacity(page, 'Data Portal')).toBe(1);

  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('the links of a project on stage take the mouse', async ({ page }) => {
  await ready(page, '/#ockhamlink');
  await expect.poll(() => opacity(page, 'OckhamLink')).toBe(1);
  const code = page.getByRole('link', { name: 'Read the code of OckhamLink' });

  const reached = await code.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  });
  expect(reached).toBe(true);
});

test('another screen of the project can take the large place', async ({ page }) => {
  await ready(page, '/#vsentinel');
  await expect.poll(() => opacity(page, 'VSentinel')).toBe(1);
  const width = (screen: number) =>
    page
      .locator(`section.stage .sheet[data-project="0"][data-screen="${screen}"]`)
      .evaluate((element) => element.getBoundingClientRect().width);
  expect(await width(0)).toBeGreaterThan(2 * (await width(1)));

  const second = await page.locator('section.stage .sheet[data-project="0"][data-screen="1"]').boundingBox();
  await page.mouse.click(
    (second?.x ?? 0) + (second?.width ?? 0) / 2,
    (second?.y ?? 0) + (second?.height ?? 0) / 2,
  );

  await expect.poll(() => width(1)).toBeGreaterThan(700);
  expect(await width(0)).toBeLessThan(400);
  expect(await opacity(page, 'VSentinel')).toBe(1);
});

test('a finished screen is sharp, and the lens magnifies it instead of drawing over it', async ({ page }) => {
  await ready(page, '/#vsentinel');
  await expect(real(page, 'VSentinel')).toHaveCSS('clip-path', 'none');
  const main = page.locator('section.stage .sheet[data-project="0"][data-screen="0"]');

  // Painted at least as large as it is shown, with an image that has enough pixels.
  await expect
    .poll(() => main.locator('.sheet-real img').evaluate((image) => (image as HTMLImageElement).currentSrc))
    .toMatch(/compare\.(1280|2560)/);
  const { painted, shown } = await main.evaluate((element) => ({
    painted: (element as HTMLElement).offsetWidth,
    shown: element.getBoundingClientRect().width,
  }));
  expect(painted).toBeGreaterThan(shown * 0.97);

  const box = await main.boundingBox();
  await page.mouse.move((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2, {
    steps: 4,
  });
  const zoom = main.locator('.sheet-zoom');
  await expect(zoom).toHaveCSS('visibility', 'visible');
  await expect
    .poll(() => zoom.locator('img').evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  // The real screen covers the drawing completely, so only one writing can be seen.
  await expect(real(page, 'VSentinel')).toHaveCSS('clip-path', 'none');
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
]) {
  test(`the edges of a tilted screen are smooth and even at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ colorScheme: 'dark' });
    await ready(page, '/#vsentinel');
    await expect(real(page, 'VSentinel')).toHaveCSS('clip-path', 'none');
    await page.waitForTimeout(700);
    const box = await page.locator('section.stage .sheet[data-project="0"][data-screen="0"]').boundingBox();
    if (!box) throw new Error('The screen is not on stage');

    const { data, info } = await sharp(await page.screenshot())
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const at = (x: number, y: number) => data[(y * info.width + x) * info.channels] ?? 0;
    const start = Math.round(box.x + box.width * 0.25);
    const columns = Array.from({ length: Math.round(box.width * 0.35) }, (_, i) => start + i);
    /** Going towards the screen from outside: the first pixel that is not the page, and the few after it. */
    const enter = (from: number, step: 1 | -1) =>
      columns.map((x) => {
        const page = at(x, from);
        let y = from;
        while (Math.abs(at(x, y) - page) < 5) y += step;
        return [0, 1, 2, 3].map((i) => at(x, y + i * step) - page);
      });
    const top = enter(Math.round(box.y) - 12, 1);
    const bottom = enter(Math.round(box.y + box.height) + 12, -1);

    // A step always starts with the full line. A smooth edge starts faint in about half of the columns.
    for (const edge of [top, bottom]) {
      const first = edge.map(([value = 0]) => value);
      const full = Math.max(...first);
      expect(first.filter((value) => value < full * 0.6).length / first.length).toBeGreaterThan(0.25);
    }
    // The line keeps its brightness along the way, instead of pulsing like a rope.
    const peaks = top.map((values) => Math.max(...values)).sort((a, b) => a - b);
    const [low = 0, high = 1] = [0.05, 0.95].map((part) => peaks[Math.floor(peaks.length * part)]);
    expect(low / high).toBeGreaterThan(0.9);
  });
}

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
      .locator('section.stage')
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

    const face = await page.locator('section.stage canvas').boundingBox();
    const intro = await page.locator('.stage-foot > [data-intro]').first().boundingBox();
    if (!face || !intro) throw new Error('The stage is not on the page');
    const below = intro.y > face.y + face.height * 0.95;
    const beside = intro.x + intro.width < face.x + face.width * 0.35;
    expect(below || beside).toBe(true);
    expect(intro.y + intro.height).toBeLessThanOrEqual(height);
  });
}
