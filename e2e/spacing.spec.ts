import { expect, test } from '@playwright/test';
import { emptyBefore } from './gaps';

const work = ['#how', '#decisions', '#result', '#screens', '.work-next'];
const pages = [
  ['/', ['#practice', '#experience', '.field-title', '#skills']],
  ['/work/vsentinel/', work],
  ['/work/ockhamlink/', work],
  ['/work/data-portal/', work],
  ['/work/tiabete/', work],
  ['/about-this-site/', ['.about-numbers', '.about-agents']],
] as const;

// The leading of the text and the air inside a drawing are part of what is seen.
const SLACK = 32;

for (const [width, height, space] of [
  [1440, 900, 128],
  [390, 844, 64],
] as const) {
  for (const [address, parts] of pages) {
    test(`${address} at ${width} leaves ${space}px between its parts (CA1)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(address);
      const off: string[] = [];
      for (const part of parts) {
        const empty = await emptyBefore(page, part);
        if (Math.abs(empty - space) > SLACK) off.push(`${part}: ${empty}px`);
      }
      expect(off).toEqual([]);
    });
  }
}
