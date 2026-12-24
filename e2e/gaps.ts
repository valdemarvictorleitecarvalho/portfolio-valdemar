import type { Page } from '@playwright/test';
import sharp from 'sharp';

/** How far a pixel has to be from the paper to count as something painted. */
const INK = 12;

/**
 * The empty band a visitor sees where one part ends and the next begins, read from the pixels of the screen. The
 * padding of a box says little about it: a tall scene or a centred title adds space that nobody chose.
 */
export async function emptyBefore(page: Page, part: string): Promise<number> {
  // With the boundary in the middle of the window, a pinned scene above has ended and this one has not begun.
  for (let tries = 0; tries < 4; tries++) {
    await page.locator(part).evaluate((element) => {
      scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: 'instant' });
    });
    // What is near arrives, and the page can grow.
    await page.waitForTimeout(500);
  }
  const boundary = await page.locator(part).evaluate((element) => element.getBoundingClientRect().top);
  // What stays over the page is not part of either side.
  const shot = await page.screenshot({
    scale: 'css',
    style: '.site-header, .section-nav { visibility: hidden !important }',
  });
  const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const paper = [...data.subarray(0, 3)];
  const painted = Array.from({ length: info.height }, (_, y) => {
    for (let x = 0; x < info.width; x++) {
      const at = (y * info.width + x) * 3;
      if (paper.some((value, i) => Math.abs((data[at + i] as number) - value) > INK)) return true;
    }
    return false;
  });
  // The band that holds the boundary, or else the first one after it.
  let from = Math.round(boundary);
  // A part that starts with a rule of its own is measured above it.
  if (painted[from] && !painted[from - 1]) from--;
  while (from < painted.length && painted[from]) from++;
  let to = from;
  while (from > 0 && !painted[from - 1]) from--;
  while (to < painted.length && !painted[to]) to++;
  return to - from;
}
