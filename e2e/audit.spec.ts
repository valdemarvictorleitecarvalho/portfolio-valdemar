import { expect, type Page, test } from '@playwright/test';
import { visit } from './live';

/** Scrolls the whole page, so every part that waits for the visitor has arrived. */
async function readAll(page: Page) {
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 500) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(30);
  }
}

// Without `visit`, on purpose: the visitor presses a link before the parts of the page are alive.
for (const name of ['Contact', 'See the work']) {
  test(`keeps every part of the home after "${name}" is pressed at once`, async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const titles = await page.locator('main h2').count();

    await page.getByRole('link', { name, exact: true }).first().click();
    await page.waitForTimeout(1000);
    await readAll(page);

    await expect(page.locator('main h2')).toHaveCount(titles);
    await expect(page.locator('#experience')).toBeAttached();
  });
}

test('translates what was already read when the language changes', async ({ page }) => {
  await page.goto('/');
  await readAll(page);
  await page.getByRole('button', { name: /English/ }).click();
  await page.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL(/pt-br/);
  await visit(page, '#field');

  await expect(page.locator('.bet-sentence:not([data-off])')).toHaveCount(1);
  await expect(page.locator('.stop-caption').filter({ hasText: 'Presenting' })).toHaveCount(0);
});

for (const width of [320, 360, 375]) {
  test(`cuts no text of the contract at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/pt-br/');
    await visit(page, '.contract');

    const rightmost = await page.locator('.contract').evaluate((contract) => {
      const texts = document.createTreeWalker(contract, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let right = 0;
      while (texts.nextNode()) {
        range.selectNodeContents(texts.currentNode);
        right = Math.max(right, range.getBoundingClientRect().right);
      }
      return right;
    });
    expect(rightmost).toBeLessThanOrEqual(width);
  });
}

test('fits the page of an unknown address in 320 pixels, in its language', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/pt-br/nothing/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

for (const [width, height] of [
  [320, 740],
  [360, 640],
  [360, 740],
  [390, 844],
] as const) {
  test(`keeps the introduction below the portrait at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of ['/', '/pt-br/', '/es/']) {
      await page.goto(path);
      await expect(page.locator('.stage[data-ready]').first()).toBeVisible();
      const face = await page.locator('.stage-face').first().boundingBox();
      const words = await page.locator('.stage [data-intro]').first().boundingBox();

      expect((face?.y ?? 0) + (face?.height ?? 0), path).toBeLessThanOrEqual(words?.y ?? 0);
    }
  });
}

test('puts the screens of a project beside its text on a phone lying down', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/');
  await expect(page.locator('.stage[data-ready]').first()).toBeVisible();
  await page.locator('#vsentinel').evaluate((stop) => stop.scrollIntoView());
  await page.waitForTimeout(2000);

  const text = await page.locator('article[data-project="0"]').boundingBox();
  const screen = await page.locator('.sheet[data-project="0"][data-screen="0"]').first().boundingBox();

  expect(screen?.x ?? 0).toBeGreaterThanOrEqual((text?.x ?? 0) + (text?.width ?? 0));
});

test('gives the focus back to its button when the palette closes by the keys', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const opener = page.getByRole('button', { name: 'Go to or do something' });
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox')).toBeFocused();

  await page.keyboard.press('Control+k');

  await expect(opener).toBeFocused();
});
