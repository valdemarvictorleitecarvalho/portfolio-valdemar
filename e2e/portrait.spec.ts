import { expect, type Page, test } from '@playwright/test';

const face = (page: Page) => page.getByRole('img', { name: /^Portrait of Valdemar Carvalho/ });

/** Share of the canvas with ink, and the ink colour, read from the pixels. */
const inkOf = (page: Page) =>
  face(page).evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    const pixels = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data ?? [];
    let dark = 0;
    let light = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const [red = 0, alpha = 0] = [pixels[i], pixels[i + 3]];
      if (alpha > 200 && red < 90) dark++;
      if (alpha > 200 && red > 180) light++;
    }
    const total = pixels.length / 4;
    return { dark: dark / total, light: light / total };
  });

/** A blank canvas has no ink, and the finished face covers close to 3% with solid colour. */
const DRAWN = 0.01;

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('the portrait is complete and still with reduced motion (CA5)', async ({ page }) => {
  await page.goto('/');
  await expect.poll(async () => (await inkOf(page)).dark).toBeGreaterThan(DRAWN);

  const first = await face(page).evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(600);
  expect(await face(page).evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL())).toBe(first);
});

test('the portrait is redrawn for the dark theme', async ({ page }) => {
  await page.goto('/');
  await expect.poll(async () => (await inkOf(page)).dark).toBeGreaterThan(DRAWN);
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();

  await expect.poll(async () => (await inkOf(page)).light).toBeGreaterThan(DRAWN);
});
