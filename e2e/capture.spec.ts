import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { blankOf, captureScreen } from '../scripts/capture-screen';

/** Text in every way that an app can paint it, each in a row of its own. */
const PAGE = `<style>
  body { margin: 0; background: #0f1620; color: #fff; font: 700 28px/40px sans-serif }
  body > * { box-sizing: border-box; display: block; width: 600px; height: 40px; margin: 0; transition: color 5s }
  .gradient { background: linear-gradient(90deg, #0af, #a0f); -webkit-background-clip: text; -webkit-text-fill-color: transparent }
  .before::before { content: 'Before' }
  input { border: 0; background: none; color: inherit; font: inherit }
</style>
<h1 style="font-size: inherit">Simplify the truth.</h1>
<p class="gradient">Gradient</p>
<p class="before"></p>
<svg><text x="0" y="28" fill="#fff">Chart</text></svg>
<input placeholder="Placeholder">
<input value="Value">
<div style="background: #c4122f"></div>`;

test('the second picture has everything but the text', async ({ page }, info) => {
  await page.setViewportSize({ width: 600, height: 280 });
  await page.setContent(PAGE);
  const picture = info.outputPath('screen.png');
  await captureScreen(page, picture);

  /** How different the brightest and the darkest points of each row are. An empty row is flat. */
  const rows = async (path: string) => {
    const image = sharp(await readFile(path)).greyscale();
    const ranges: number[] = [];
    for (let row = 0; row < 7; row++) {
      const area = image.clone().extract({ left: 0, top: row * 40 + 2, width: 600, height: 36 });
      const [channel] = (await sharp(await area.png().toBuffer()).stats()).channels;
      ranges.push((channel?.max ?? 0) - (channel?.min ?? 0));
    }
    return ranges;
  };
  const [screen, blank] = [await rows(picture), await rows(blankOf(picture))];
  for (const range of screen.slice(0, 6)) expect(range).toBeGreaterThan(60);
  expect(blank).toEqual([0, 0, 0, 0, 0, 0, 0]);

  // The shapes are still there.
  const { data } = await sharp(await readFile(blankOf(picture)))
    .extract({ left: 300, top: 260, width: 1, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect([...data]).toEqual([196, 18, 47]);
});
