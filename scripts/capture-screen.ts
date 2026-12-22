import type { Page } from '@playwright/test';

/** Name of the second picture of a screen, the one without text. */
export const blankOf = (picture: string) => picture.replace(/\.png$/, '.blank.png');

/**
 * Makes every letter of a page invisible without moving anything. Icons painted with the colour of the text go with
 * it, which is right: they are drawn like letters.
 */
async function hideText(page: Page) {
  await page.addStyleTag({
    content: `*, *::before, *::after, *::placeholder {
      color: transparent !important;
      -webkit-text-fill-color: transparent !important;
      -webkit-text-stroke-color: transparent !important;
      text-shadow: none !important;
      text-decoration-color: transparent !important;
      transition: none !important;
    }
    svg text { fill: transparent !important; stroke: transparent !important; }`,
  });
  // Letters filled with a gradient have no colour of their own: the background is cut in their shape.
  await page.evaluate(() => {
    for (const element of document.querySelectorAll<HTMLElement>('body *')) {
      if (getComputedStyle(element).webkitBackgroundClip.includes('text'))
        element.style.setProperty('background', 'none', 'important');
    }
  });
}

/**
 * Takes the two pictures that `pnpm screens:build` needs: the screen, and the same screen without its text. The
 * difference between them is exactly the text, so nobody has to guess what is a letter from its pixels.
 */
export async function captureScreen(page: Page, picture: string): Promise<void> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.screenshot({ path: picture, animations: 'disabled' });
  await hideText(page);
  await page.screenshot({ path: blankOf(picture), animations: 'disabled' });
}
