import { expect, type Page, test } from '@playwright/test';
import { visit } from './live';

const stageReady = (page: Page) =>
  expect(page.locator('section.stage')).toHaveAttribute('data-ready', '', { timeout: 15_000 });

/** Widths of the canvases that something was drawn on. A canvas that nobody touched is 300 by 150. */
const drawn = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('canvas')].map((canvas) =>
      canvas.width === 300 && canvas.height === 150 ? 0 : canvas.width,
    ),
  );

test('every drawing in characters is made again on a denser screen', async ({ page }) => {
  // No browser here can move a page to another screen, so the page hears it from this stand-in for the query.
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    const queries: EventTarget[] = [];
    window.matchMedia = (media) => {
      if (!media.startsWith('(resolution:')) return real(media);
      const query = Object.assign(new EventTarget(), { media, matches: true });
      queries.push(query);
      return query as unknown as MediaQueryList;
    };
    Object.assign(window, {
      moveToDenserScreen() {
        Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
        for (const query of [...queries]) query.dispatchEvent(new Event('change'));
      },
    });
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await stageReady(page);
  for (const part of ['#field', '#contact']) {
    await visit(page, part);
    await page.locator(part).evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
  }
  // The portrait, the map, the photos in characters and the closing scene.
  for (const canvas of ['.stage-face', '.field-land', '.stop-print'])
    await expect
      .poll(() =>
        page
          .locator(canvas)
          .last()
          .evaluate((element) => (element as HTMLCanvasElement).width),
      )
      .not.toBe(300);
  const before = await drawn(page);

  await page.evaluate(() => (window as unknown as { moveToDenserScreen: () => void }).moveToDenserScreen());

  // A rounded pixel may be lost, since each side is worked out from its size in CSS.
  await expect
    .poll(async () => {
      const after = await drawn(page);
      return before.flatMap((width, i) => (width && Math.abs((after[i] ?? 0) - width * 2) > 2 ? [i] : []));
    })
    .toEqual([]);
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('a tap where a screen is about to pass does not hold the orbit', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await stageReady(page);
    // The middle of a screen that is in front. The next ones follow the same path, so they will pass there.
    const point = await page.evaluate(() => {
      for (const sheet of document.querySelectorAll<HTMLElement>('section.stage .sheet')) {
        const { left, top, width, height } = sheet.getBoundingClientRect();
        const middle = { x: left + width / 2, y: top + height / 2 };
        if (Number(sheet.style.zIndex) >= 3 && sheet.contains(document.elementFromPoint(middle.x, middle.y)))
          return middle;
      }
      return null;
    });
    if (!point) throw new Error('No screen is in front of the head');
    const onSheet = () =>
      page.evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest('.sheet')), point);
    // The screen leaves, with room to spare: a browser gives a tap near a link to the link, and it would open it.
    const nearSheet = () =>
      page.evaluate(
        ({ x, y }) =>
          [-40, 0, 40].some((dx) =>
            [-40, 0, 40].some((dy) =>
              document.elementFromPoint(x + dx, y + dy)?.closest('a, button, .sheet'),
            ),
          ),
        point,
      );
    await expect.poll(nearSheet, { timeout: 30_000, intervals: [100] }).toBe(false);
    await page.touchscreen.tap(point.x, point.y);

    await expect.poll(onSheet, { timeout: 30_000, intervals: [100] }).toBe(true);
    const places = () =>
      page.locator('.sheet').evaluateAll((all) => all.map((sheet) => (sheet as HTMLElement).style.transform));
    const before = await places();
    await page.waitForTimeout(1_500);
    expect(await places()).not.toEqual(before);
    await expect(page).toHaveURL('/');
  });
});
