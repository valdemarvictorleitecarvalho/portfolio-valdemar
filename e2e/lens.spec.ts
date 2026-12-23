import { expect, type Page, test } from '@playwright/test';

const face = (page: Page) => page.getByRole('img', { name: /^Portrait of Valdemar Carvalho/ });

/** Fingerprint of a square of the canvas, given in page pixels. */
const patch = (page: Page, x: number, y: number) =>
  face(page).evaluate(
    (element, point) => {
      const canvas = element as HTMLCanvasElement;
      const box = canvas.getBoundingClientRect();
      const scale = canvas.width / box.width;
      const [left, top] = [(point.x - box.x) * scale - 20, (point.y - box.y) * scale - 20];
      let hash = 0;
      for (const value of canvas.getContext('2d')?.getImageData(left, top, 40, 40).data ?? []) {
        hash = (hash * 31 + value) | 0;
      }
      return hash;
    },
    { x, y },
  );

/** The portrait assembles on load, so tests wait until it is whole. */
const ready = async (page: Page) => {
  await page.goto('/');
  await expect(page.locator('section.stage')).toHaveAttribute('data-ready', '');
};

test('the lens brings detail to where the pointer is', async ({ page }) => {
  await ready(page);
  const point = { x: 640, y: 560 };
  await page.mouse.move(20, 300);
  await page.waitForTimeout(500);
  const plain = await patch(page, point.x, point.y);

  await page.mouse.move(point.x, point.y, { steps: 5 });
  await expect.poll(() => patch(page, point.x, point.y)).not.toBe(plain);
});

test('the face can be rewritten with commits, by button or by click, and back', async ({ page }) => {
  await ready(page);
  const toCommits = page.getByRole('button', { name: 'Write my face in commits' });
  const toCharacters = page.getByRole('button', { name: 'Back to characters' });

  await toCommits.press('Enter');
  await expect(toCharacters).toBeVisible();
  await toCharacters.click();
  await expect(toCommits).toBeVisible();

  const box = await face(page).boundingBox();
  await page.mouse.click((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) * 0.6);
  await expect(toCharacters).toBeVisible();
});

test('the face is only drawn again when something on it changes', async ({ page }) => {
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.clearRect;
    const counter = Object.assign(window, { cleared: 0 });
    CanvasRenderingContext2D.prototype.clearRect = function (...area) {
      if (this.canvas.isConnected) counter.cleared++;
      return original.apply(this, area);
    };
  });
  await ready(page);
  const drawnIn = (time: number) =>
    page.evaluate(async (wait) => {
      const counter = window as unknown as { cleared: number };
      const before = counter.cleared;
      await new Promise((resolve) => setTimeout(resolve, wait));
      return counter.cleared - before;
    }, time);

  // At rest a few characters change nine times in a second, and the screen has sixty frames.
  await expect.poll(() => drawnIn(1000)).toBeLessThan(15);
  await page.getByRole('button', { name: 'Stop the movement' }).click();
  await page.mouse.move(5, 5);
  await expect.poll(() => drawnIn(1000), { timeout: 15_000 }).toBeLessThan(3);
});

test('nothing is drawn while the stage is off screen (CA14)', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.requestAnimationFrame.bind(window);
    const counter = Object.assign(window, { drawn: 0 });
    window.requestAnimationFrame = (callback) => {
      counter.drawn++;
      return original(callback);
    };
  });
  await ready(page);
  const frames = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn);

  const before = await frames();
  await expect.poll(frames).toBeGreaterThan(before);

  // Something after the stage, tall enough to push it off the screen.
  await page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', '<div style="height: 200vh"></div>');
    scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
  });
  await page.waitForTimeout(300);
  const away = await frames();
  await page.waitForTimeout(1000);
  expect((await frames()) - away).toBeLessThanOrEqual(1);
});
