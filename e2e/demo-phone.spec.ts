import { expect, test } from '@playwright/test';
import { demos, inView, spot } from './demo-fixtures';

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
