import { expect, type Locator, type Page, test } from '@playwright/test';
import { visit } from './live';

/** How much two boxes cover each other, in pixels of the smaller side. */
async function overlap(first: Locator, second: Locator) {
  const [a, b] = [await first.boundingBox(), await second.boundingBox()];
  if (!a || !b) throw new Error(`No box to compare: ${a ? second : first}`);
  const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const down = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return Math.max(0, Math.min(across, down));
}

const language = async (page: Page, name: string) => {
  await page.locator('button[popovertarget="language-menu"]').click();
  await page.getByRole('link', { name, exact: true }).click();
};

const command = async (page: Page, words: string) => {
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill(words);
  await page.keyboard.press('Enter');
};

test.describe('with a browser in Portuguese', () => {
  test.use({ locale: 'pt-BR' });

  test('a language chosen in the palette is remembered', async ({ page }) => {
    await page.goto('/pt-br/');
    await page.waitForLoadState('networkidle');
    await command(page, 'English');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/');
  });
});

test('a connection that fails does not turn a page into the 404', async ({ page, context }) => {
  await page.goto('/work/tiabete/');
  await page.waitForLoadState('networkidle');
  await context.setOffline(true);
  await command(page, 'VSentinel');

  await expect(page.getByRole('heading', { name: 'This page did not load' })).toBeVisible();
  await context.setOffline(false);
  await page.getByRole('link', { name: 'Try again' }).click();
  await expect(page).toHaveTitle('VSentinel, Valdemar Carvalho');
});

test('the wires of the screen follow the names in another language', async ({ page }) => {
  const gaps = () =>
    page.evaluate(() => {
      const view = document.querySelector('.exploded-view')?.getBoundingClientRect() as DOMRect;
      return [...document.querySelectorAll('.exploded-wire')].map((wire, i) => {
        const label = document.querySelectorAll('.exploded-list h2')[i]?.getBoundingClientRect() as DOMRect;
        const at = new DOMMatrix(getComputedStyle(wire).transform);
        // Adding zero turns -0 into 0, and leaves a NaN to fail.
        return Math.round(at.m42 - (label.top + label.height / 2 - view.top - view.height / 2)) + 0;
      });
    });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about-this-site/');
  await page.waitForLoadState('networkidle');
  await language(page, 'Português');

  await expect.poll(gaps).toEqual([0, 0, 0, 0, 0]);
});

test('the kilometres of the map are written in the new language', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await visit(page, '#field');
  await expect(page.locator('#field .field-far-km')).toHaveText('2,147 km');
  await language(page, 'Português');
  await visit(page, '#field');

  await expect(page.locator('#field .field-far-km')).toHaveText('2.147 km');
});

test('writing the face again throws no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  const button = page.locator('.stage-retype');
  for (let i = 0; i < 12; i += 1) {
    await button.click();
    await page.waitForTimeout(150);
  }

  expect(errors).toEqual([]);
});

for (const [width, height] of [
  [1024, 768],
  [1280, 800],
  [320, 568],
  [320, 640],
] as const) {
  test(`the portrait stays clear of the words, ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const address of ['/', '/pt-br/', '/es/']) {
      await page.goto(address);
      await page.waitForLoadState('networkidle');
      await page.waitForFunction(() => document.querySelector('.stage[data-ready]'));
      const face = page.locator('.stage-track canvas');
      for (const words of ['p', 'ul']) {
        const text = page.locator(`.stage-track [data-intro] ${words}`).first();
        expect.soft(await overlap(face, text), `${address} ${words}`).toBe(0);
      }
      if (width < 1024) continue;
      await visit(page, '#contact a');
      const links = await page.locator('.finale-text a').all();
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect.soft(await overlap(page.locator('.finale canvas'), link), `${address} closing`).toBe(0);
      }
    }
  });
}

test('without JavaScript no part is printed over another', async ({ browser }) => {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width, height: 800 } });
    await page.goto('/es/');
    expect(await overlap(page.locator('.experience-roles'), page.locator('#field h2'))).toBe(0);
    await page.close();
  }
});

test('without JavaScript the page still follows a dark system', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(15, 22, 32)');
  await page.close();
});

test('the colour of the browser bar follows the theme', async ({ page }) => {
  const bar = page.locator('meta[name="theme-color"]');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(bar).toHaveAttribute('content', '#f5f7f9');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(bar).toHaveAttribute('content', '#0f1620');
});

test('nothing of how I work is cut at 320 pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const address of ['/', '/pt-br/', '/es/']) {
    await page.goto(address);
    await visit(page, '#practice button');
    const cut = await page.locator('#practice').evaluate((part) =>
      [...part.querySelectorAll('p, li, h3, circle, button')]
        .filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 1 && box.right > innerWidth + 1;
        })
        .map((element) => `${element.tagName} ${element.textContent?.slice(0, 30)}`),
    );
    expect(cut, address).toEqual([]);
  }
});

const scrolled = (page: Page) => page.evaluate(() => Math.round(scrollY));
const stageReady = (page: Page) =>
  expect(page.locator('section.stage')).toHaveAttribute('data-ready', '', { timeout: 15_000 });
const topOf = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => Math.round(element.getBoundingClientRect().top));

test('coming back from a project keeps the place, also with an address that has a part', async ({ page }) => {
  await page.goto('/');
  await stageReady(page);
  await page.getByRole('link', { name: 'See the work' }).click();
  await expect(page).toHaveURL('/#work');
  await visit(page, '#skills');
  await page.locator('#skills').evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
  const before = await scrolled(page);
  // By the palette, which does not scroll the page to reach a link.
  await command(page, 'How this site');
  await expect(page).toHaveURL('/about-this-site/');
  await page.goBack();

  await expect.poll(async () => Math.abs((await scrolled(page)) - before)).toBeLessThan(200);
});

for (const address of ['/', '/#work']) {
  test(`a reload below the stage stays where it was, from ${address}`, async ({ page }) => {
    await page.goto(address);
    await stageReady(page);
    await visit(page, '#skills');
    await page.locator('#skills').evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
    const before = await topOf(page, '#skills');
    await page.reload();
    // The face only assembles on a screen, so what tells that the stage took the place of the list is its track.
    await expect(page.locator('.stage-track[data-scrolls]')).toBeAttached();

    await expect.poll(async () => Math.abs((await topOf(page, '#skills')) - before)).toBeLessThan(8);
  });
}

test('a new tab from the stage leaves the next transition whole', async ({ page, context }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto('/#vsentinel');
  await stageReady(page);
  const opened = context.waitForEvent('page');
  await page
    .getByRole('link', { name: 'Read the story of VSentinel' })
    .click({ modifiers: ['ControlOrMeta'] });
  await (await opened).close();
  await expect(page).toHaveURL('/#vsentinel');

  await page.goto('/#tiabete');
  await stageReady(page);
  await page.getByRole('link', { name: 'Read the story of TiaBete' }).click();
  await expect(page).toHaveTitle('TiaBete, Valdemar Carvalho');
  expect(problems).toEqual([]);
});

test('a palette that does not arrive leaves the page as it is', async ({ page }) => {
  await page.route(/\/assets\/palette-[^/]+\.js$/, (route) => route.abort());
  await page.goto('/');
  await stageReady(page);
  await page.keyboard.press('Control+k');

  await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
  await expect(page.getByRole('heading', { name: 'This page did not load' })).toBeHidden();
});

test('a selection that ends outside the palette does not close it', async ({ page }) => {
  await page.goto('/about-this-site/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox');
  await box.fill('experience');
  await box.hover();
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();

  await expect(box).toBeVisible();
});
