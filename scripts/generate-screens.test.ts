import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { drawScreen } from './generate-screens';

const picture = (shapes: string) =>
  sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80">
    <rect width="120" height="80" fill="#fff"/>${shapes}</svg>`),
  )
    .png()
    .toBuffer();

/** Opacity of the ink at one pixel, from 0 to 255, for a screen with some shapes and some text over them. */
const inkOf = async ({ shapes = '', text = '' }) => {
  const [screen, blank] = await Promise.all([picture(shapes + text), picture(shapes)]);
  const { drawing } = await drawScreen(screen, blank, { density: 1, drawing: 120, sketch: 60 });
  const { data, info } = await sharp(drawing).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return (x: number, y: number) => data[(y * info.width + x) * info.channels + 3] ?? -1;
};

/** Bars as thick as the strokes of a heading, with less space between them than inside them. */
const heading = (stroke: number, gap: number) =>
  Array.from(
    { length: 5 },
    (_, i) => `<rect x="${20 + i * (stroke + gap)}" y="20" width="${stroke}" height="40" fill="#111"/>`,
  ).join('');

describe('drawScreen', () => {
  it('turns a filled area into its outline', async () => {
    const ink = await inkOf({ shapes: '<rect x="30" y="20" width="60" height="40" fill="#0af"/>' });

    expect(ink(60, 20)).toBeGreaterThan(150);
    expect(ink(60, 40)).toBeLessThan(20);
    expect(ink(10, 10)).toBeLessThan(20);
  });

  it('keeps thin text solid', async () => {
    const ink = await inkOf({ text: '<rect x="20" y="40" width="80" height="2" fill="#111"/>' });

    expect(ink(60, 40)).toBeGreaterThan(150);
  });

  it.each([
    { stroke: 4, gap: 2 },
    { stroke: 9, gap: 3 },
    { stroke: 15, gap: 2 },
  ])('draws letters of $stroke pixels, $gap apart, once and whole', async ({ stroke, gap }) => {
    const ink = await inkOf({ text: heading(stroke, gap) });

    for (let i = 0; i < 5; i++) {
      const left = 20 + i * (stroke + gap);
      // Solid from side to side: an outline would leave the middle empty.
      for (let x = left + 1; x < left + stroke - 1; x++)
        expect(ink(x, 40), `letter ${i}`).toBeGreaterThan(200);
    }
    expect(ink(17, 40)).toBeLessThan(40);
    expect(ink(60, 15)).toBeLessThan(40);
  });

  it('leaves the shape behind a text as it was', async () => {
    const shapes = '<rect x="10" y="10" width="100" height="60" fill="#0af"/>';
    const [alone, below] = [await inkOf({ shapes }), await inkOf({ shapes, text: heading(9, 3) })];

    for (const [x, y] of [
      [10, 40],
      [60, 10],
      [100, 30],
    ] as const)
      expect(below(x, y)).toBe(alone(x, y));
  });

  it('refuses two pictures that are not of the same screen', async () => {
    const small = await sharp({ create: { width: 60, height: 80, channels: 3, background: '#fff' } })
      .png()
      .toBuffer();
    const options = { density: 1, drawing: 120, sketch: 60 };
    await expect(drawScreen(await picture(''), small, options)).rejects.toThrow(/same size/);
  });
});
