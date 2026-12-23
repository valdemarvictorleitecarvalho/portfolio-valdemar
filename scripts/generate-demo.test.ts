import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { changeBetween } from './generate-demo.ts';

const DENSITY = 2;

/** A screen of 60 by 40 pixels with some rectangles on it, each one `[left, top, width, height]`. */
const screen = (...marks: [number, number, number, number][]) =>
  sharp({ create: { width: 60, height: 40, channels: 3, background: '#fff' } })
    .composite(
      marks.map(([left, top, width, height]) => ({
        input: { create: { width, height, channels: 3, background: '#06c' } },
        left,
        top,
      })),
    )
    .png()
    .toBuffer();

const pixels = (image: Buffer) => sharp(image).removeAlpha().raw().toBuffer();

describe('changeBetween', () => {
  it('gives a part that turns one screen into the next one (CA11)', async () => {
    const [before, after] = await Promise.all([screen(), screen([21, 13, 5, 4])]);
    const [x, y, width, height] = await changeBetween(before, after, DENSITY);
    const box = {
      left: x * DENSITY,
      top: y * DENSITY,
      width: width * DENSITY,
      height: height * DENSITY,
    };
    const part = await sharp(after).extract(box).png().toBuffer();
    const joined = await sharp(before)
      .composite([{ input: part, left: box.left, top: box.top }])
      .png()
      .toBuffer();

    expect(await pixels(joined)).toEqual(await pixels(after));
    expect(width * height).toBeLessThan(150);
  });

  it('starts and ends on whole pixels of the app, inside the screen', async () => {
    const [before, after] = await Promise.all([screen(), screen([0, 37, 60, 3])]);
    expect(await changeBetween(before, after, DENSITY)).toEqual([0, 16, 30, 4]);
  });

  it('refuses two screens that are the same, or that have different sizes', async () => {
    const same = await screen();
    await expect(changeBetween(same, same, DENSITY)).rejects.toThrow(/nothing changed/i);
    const small = await sharp(same).resize(30).png().toBuffer();
    await expect(changeBetween(same, small, DENSITY)).rejects.toThrow(/same size/i);
  });
});
