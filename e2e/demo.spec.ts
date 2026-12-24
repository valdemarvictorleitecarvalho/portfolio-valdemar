import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const demos = [
  { slug: 'vsentinel', title: 'VSentinel', presses: 9, drawings: 0 },
  { slug: 'ockhamlink', title: 'OckhamLink', presses: 7, drawings: 0 },
  { slug: 'data-portal', title: 'Data Portal', presses: 6, drawings: 0 },
  { slug: 'tiabete', title: 'TiaBete', presses: 7, drawings: 5 },
];

/** Opens the page as in a second look, when nothing plays by itself. */
async function openAtRest(page: Page, slug: string) {
  await page.addInitScript((key) => sessionStorage.setItem(key, 'yes'), `demo-${slug}`);
  await page.goto(`/work/${slug}/`);
  await inView(page);
}

/** Brings the whole stage into view and waits until it can be used. */
async function inView(page: Page) {
  await page.locator('.work-frame').evaluate((frame) => frame.scrollIntoView({ block: 'center' }));
  await page.locator('.demo-take').waitFor({ state: 'attached', timeout: 15_000 });
}

const time = (page: Page) =>
  page
    .getByRole('slider', { name: 'Moment of the demonstration' })
    .evaluate((input: HTMLInputElement) => input.valueAsNumber);
const spot = (page: Page) => page.locator('.demo-spot:not([aria-disabled="true"])');

for (const { slug, title, presses } of demos) {
  test.describe(`the demonstration of ${title}`, () => {
    test('plays by itself once per visit, and the page scrolls meanwhile (CA2, CA4)', async ({ page }) => {
      await page.goto(`/work/${slug}/`);
      await inView(page);
      await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible({ timeout: 15_000 });
      const before = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, 200);
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);

      await page.reload();
      await inView(page);
      await expect(page.getByRole('button', { name: 'Watch again' })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0);
      await page.waitForTimeout(700);
      await expect(page.getByRole('button', { name: 'Watch again' })).toBeVisible();
    });

    test('stops when it is paused or out of the screen, and goes on from there (CA3)', async ({ page }) => {
      await openAtRest(page, slug);
      await page.getByRole('button', { name: 'Watch again' }).click();
      await expect.poll(() => time(page)).toBeGreaterThan(0.5);
      await page.getByRole('button', { name: 'Pause' }).click();
      const paused = await time(page);
      await page.waitForTimeout(400);
      expect(await time(page)).toBe(paused);

      await page.getByRole('button', { name: 'Continue' }).click();
      await expect.poll(() => time(page)).toBeGreaterThan(paused);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(300);
      const away = await time(page);
      await page.waitForTimeout(500);
      expect(await time(page)).toBe(away);
    });

    test('waits for each press of the visitor, up to the end (CA1, CA5)', async ({ page }) => {
      test.setTimeout(90_000);
      await openAtRest(page, slug);
      const below = page.locator('.work-body');
      const place = await below.evaluate((body) => body.getBoundingClientRect().top + scrollY);
      await page.getByRole('button', { name: 'Use it myself' }).click();

      for (let i = 0; i < presses; i++) {
        await spot(page).waitFor({ timeout: 12_000 });
        if (i === 0) {
          const waiting = await time(page);
          await page.waitForTimeout(500);
          expect(await time(page)).toBe(waiting);
        }
        await spot(page).click();
      }

      await expect(page.getByRole('button', { name: 'Watch again' })).toBeVisible({ timeout: 15_000 });
      await expect(page.locator('.demo-scene')).toBeHidden();
      await expect(page.locator('.work-cover-main')).toBeVisible();
      expect(await below.evaluate((body) => body.getBoundingClientRect().top + scrollY)).toBeCloseTo(
        place,
        1,
      );
    });

    test('can be used with the keyboard alone (CA5)', async ({ page }) => {
      test.setTimeout(90_000);
      await openAtRest(page, slug);
      await page.getByRole('button', { name: 'Use it myself' }).press('Enter');
      for (let i = 0; i < presses; i++) {
        await expect(spot(page)).toBeFocused({ timeout: 12_000 });
        await page.keyboard.press('Enter');
      }
      await expect(page.getByRole('button', { name: 'Watch again' })).toBeFocused({ timeout: 15_000 });
    });

    test('shows the moment that the line of time is taken to (CA6)', async ({ page }) => {
      await openAtRest(page, slug);
      const line = page.getByRole('slider', { name: 'Moment of the demonstration' });
      const box = await line.boundingBox();
      if (!box) throw new Error('There is no line of time');
      const middle = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width - 12, middle);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2, middle, { steps: 8 });
      const held = await time(page);
      expect(held).toBeGreaterThan(9);
      expect(held).toBeLessThan(11.5);
      await expect(page.locator('.demo-scene')).toBeVisible();
      await page.waitForTimeout(300);
      expect(await time(page)).toBe(held);
      await page.mouse.up();
      await expect.poll(() => time(page)).toBeGreaterThan(held);

      await line.press('ArrowLeft');
      const before = await time(page);
      await line.press('ArrowLeft');
      expect(await time(page)).toBeCloseTo(before - 0.5, 1);
    });

    test('has no serious accessibility violations while it waits for the visitor', async ({ page }) => {
      await openAtRest(page, slug);
      await page.getByRole('button', { name: 'Use it myself' }).click();
      await spot(page).waitFor({ timeout: 12_000 });
      const { violations } = await new AxeBuilder({ page }).include('.work-frame').analyze();
      expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
    });
  });
}

for (const { slug, title, presses } of demos) {
  for (const [width, locale] of [
    [390, 'pt-br/'],
    [320, 'es/'],
  ] as const) {
    test(`${title} fits a phone of ${width} pixels at each press (CA8)`, async ({ browser, browserName }) => {
      test.setTimeout(90_000);
      const page = await browser.newPage({
        viewport: { width, height: 700 },
        hasTouch: true,
        isMobile: browserName === 'chromium',
      });
      await page.addInitScript((key) => sessionStorage.setItem(key, 'yes'), `demo-${slug}`);
      await page.goto(`/${locale}work/${slug}/`);
      await inView(page);
      await page.locator('.demo-driver').tap();

      for (let i = 0; i < presses; i++) {
        await spot(page).waitFor({ timeout: 12_000 });
        const cut = await page.evaluate(() => {
          const stage = document.querySelector('.demo-stage')?.getBoundingClientRect();
          const parts = document.querySelectorAll('.demo-words, .demo-instruction, .demo-spot-mark');
          return [...parts]
            .map((part) => ({ name: part.textContent || part.className, box: part.getBoundingClientRect() }))
            .filter(({ box }) => box.width > 0)
            .filter(
              ({ box }) =>
                !stage ||
                box.left < stage.left - 1 ||
                box.right > stage.right + 1 ||
                box.top < stage.top - 1 ||
                box.bottom > stage.bottom + 1,
            )
            .map(({ name }) => name);
        });
        expect(cut, `press ${i}`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await spot(page).tap();
      }
      await expect(page.locator('.demo-scene')).toBeHidden({ timeout: 15_000 });
      await page.close();
    });
  }
}

test('pressing the app during the demonstration takes it over', async ({ page }) => {
  await openAtRest(page, 'vsentinel');
  await page.getByRole('button', { name: 'Watch again' }).click();
  await expect.poll(() => time(page)).toBeGreaterThan(0.3);
  await page.locator('.demo-stage').click();
  await expect(page.getByRole('button', { name: 'Back to watching' })).toBeVisible();
});

// VSentinel, OckhamLink and Data Portal tell these parts in a form of their own, without small drawings.
for (const { slug, title, drawings: count } of demos.filter(({ drawings }) => drawings > 0)) {
  test(`the small drawings of ${title} move one at a time and end as they are drawn (CA9)`, async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.goto(`/work/${slug}/`);
    const drawings = page.locator('.vignette');
    await expect(drawings).toHaveCount(count);
    for (const drawing of await drawings.all()) {
      await drawing.evaluate((element) => element.scrollIntoView({ block: 'center' }));
      await expect(drawing.locator('.vignette-again')).toHaveAttribute('data-on', 'true', {
        timeout: 15_000,
      });
      const displaced = await drawing.evaluate(
        (element) =>
          [...element.querySelectorAll<SVGGElement>('[data-part]:not(.v-passing)')].filter((part) => {
            const { transform, opacity } = getComputedStyle(part);
            const { a, b, c, d, e, f } = new DOMMatrix(transform);
            const moved = [a - 1, b, c, d - 1, e, f].some((value) => Math.abs(value) > 0.01);
            return moved || Number(opacity) < 0.99;
          }).length,
      );
      expect(displaced).toBe(0);
    }

    await drawings.first().evaluate((element) => element.scrollIntoView({ block: 'center' }));
    const again = drawings.first().getByRole('button', { name: 'Play the drawing again' });
    await again.press('Enter');
    await expect(again).not.toHaveAttribute('data-on');
  });
}

test('with reduced motion there is only the cover (CA9)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/data-portal/');
  await page.locator('.work-frame').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(page.locator('.work-cover-main')).toBeVisible();
  await expect(page.locator('.work-frame').getByText('Sample data')).toBeVisible();
  await expect(page.locator('.demo-stage, .demo-pause, .vignette-again')).toHaveCount(0);
});

test('with reduced motion the small drawings are there, finished', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/tiabete/');
  await expect(page.locator('.vignette svg')).toHaveCount(5);
  await expect(page.locator('.vignette-again')).toHaveCount(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the cover is there, with no controls (CA9)', async ({ page }) => {
    await page.goto('/work/vsentinel/');
    await expect(page.locator('.work-cover-main')).toBeVisible();
    await expect(page.locator('.work-frame').getByText('Sample data')).toBeVisible();
    await expect(page.locator('.demo button')).toHaveCount(0);
  });
});
