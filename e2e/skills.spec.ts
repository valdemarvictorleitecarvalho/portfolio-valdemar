import { expect, type Page, test } from '@playwright/test';
import { visit } from './live';

const open = async (page: Page, width: number, height: number, address = '/') => {
  await page.setViewportSize({ width, height });
  await page.goto(address);
  await visit(page, '.map-line');
  await page.evaluate(() => document.fonts.ready);
};

test('the name of the map starts on the same edge as the other names (CA1)', async ({ page }) => {
  await open(page, 1440, 900);
  const left = (selector: string) =>
    page.locator(selector).evaluate((element) => Math.round(element.getBoundingClientRect().left));
  expect(await left('#skills-title')).toBe(await left('#practice-title'));
});

for (const address of ['/', '/pt-br/', '/es/']) {
  for (const width of [1024, 1440]) {
    test(`${address} at ${width} keeps every name of the map readable and apart (CA2)`, async ({ page }) => {
      await open(page, width, 900, address);
      const names = await page.locator('.map-name, .map-line').evaluateAll((elements) =>
        elements.map((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const { left, right, top, bottom } = range.getBoundingClientRect();
          const size = Number.parseFloat(getComputedStyle(element).fontSize);
          return { name: element.textContent, size, left, right, top, bottom };
        }),
      );
      expect(names.length).toBeGreaterThan(20);
      expect(names.filter(({ size }) => size < 14)).toEqual([]);
      const touching = names.flatMap((a, i) =>
        names
          .slice(i + 1)
          .filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
          .map((b) => `${a.name} / ${b.name}`),
      );
      expect(touching).toEqual([]);
    });
  }
}

test('a narrow screen chooses a line by a word, not by a box (CA3)', async ({ page }) => {
  await open(page, 390, 844);
  const boxes = await page.locator('.map-line').evaluateAll((elements) =>
    elements.map((element) => {
      const style = getComputedStyle(element);
      return [style.borderTopWidth, style.borderLeftWidth, style.borderRightWidth].join(' ');
    }),
  );
  expect([...new Set(boxes)]).toEqual(['0px 0px 0px']);
});
