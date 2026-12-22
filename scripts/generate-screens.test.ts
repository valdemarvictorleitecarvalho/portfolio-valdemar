import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { drawScreen } from './generate-screens';

const canvas = (shapes: string) =>
  sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80">
    <rect width="120" height="80" fill="#fff"/>${shapes}</svg>`),
  )
    .png()
    .toBuffer();

/** Opacity of the ink at one pixel, from 0 to 255. */
const inkAt = async (image: Buffer) => {
  const { drawing } = await drawScreen(image, { density: 1, letter: 21, drawing: 120, sketch: 60 });
  const { data, info } = await sharp(drawing).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return (x: number, y: number) => data[(y * info.width + x) * info.channels + 3] ?? -1;
};

describe('drawScreen', () => {
  it('turns a filled area into its outline', async () => {
    const ink = await inkAt(await canvas('<rect x="30" y="20" width="60" height="40" fill="#0af"/>'));

    expect(ink(60, 20)).toBeGreaterThan(150);
    expect(ink(60, 40)).toBeLessThan(20);
    expect(ink(10, 10)).toBeLessThan(20);
  });

  it('keeps thin strokes such as text solid', async () => {
    const ink = await inkAt(await canvas('<rect x="20" y="40" width="80" height="2" fill="#111"/>'));

    expect(ink(60, 40)).toBeGreaterThan(150);
  });

  it('draws a bold letter once, without an outline around it', async () => {
    const ink = await inkAt(await canvas('<rect x="50" y="20" width="9" height="40" fill="#111"/>'));

    expect(ink(54, 40)).toBeGreaterThan(200);
    // An outline would leave ink outside the letter, or a gap between the letter and its edge.
    for (const x of [44, 46, 63, 65]) expect(ink(x, 40)).toBeLessThan(40);
  });
});
