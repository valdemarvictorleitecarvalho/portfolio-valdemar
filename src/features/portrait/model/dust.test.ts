import { afterEach, describe, expect, it, vi } from 'vitest';
import { type FakeContext, fakeCanvas } from '../../../../tests/fake-canvas';
import { buildAtlas } from './atlas';
import { createDust, glyphOf, putGlyph } from './dust';

/** A glyph of 2 by 2, with ink of different strength in each pixel. The strength is in the highest byte. */
const ink = (strength: number) => ((strength << 24) | 0x261a12) >>> 0;
const glyph = glyphOf(Uint32Array.from([ink(10), ink(20), ink(30), ink(40)]), 2);
const strengths = (image: Uint32Array) => Array.from(image, (pixel) => pixel >>> 24);

describe('glyphOf', () => {
  it('forgets the empty part', () => {
    const { columns, rows, ink: found } = glyphOf(Uint32Array.from([0, 0, 0, 0, 0, ink(9)]), 3);

    expect([...columns, ...rows]).toEqual([2, 1]);
    expect(strengths(found)).toEqual([9]);
  });
});

describe('putGlyph', () => {
  it('copies a character to its place', () => {
    const image = new Uint32Array(16);
    putGlyph(image, 4, glyph, 1, 1);

    expect(strengths(image)).toEqual([0, 0, 0, 0, 0, 10, 20, 0, 0, 30, 40, 0, 0, 0, 0, 0]);
  });

  it('keeps the strongest ink where two characters meet', () => {
    const image = new Uint32Array(16);
    putGlyph(image, 4, glyph, 0, 0);
    putGlyph(image, 4, glyph, 1, 0);

    expect(strengths(image).slice(0, 8)).toEqual([10, 20, 20, 0, 30, 40, 40, 0]);
  });

  it.each([
    ['left', -1, 0, [20, 0, 0, 0, 40, 0, 0, 0]],
    ['top', 0, -1, [30, 40, 0, 0, 0, 0, 0, 0]],
    ['right', 3, 0, [0, 0, 0, 10, 0, 0, 0, 30]],
  ])(
    'cuts what leaves by the %s, instead of bringing it back on the other side',
    (_, left, top, expected) => {
      const image = new Uint32Array(16);
      putGlyph(image, 4, glyph, left, top);

      expect(strengths(image).slice(0, 8)).toEqual(expected);
      expect(strengths(image).slice(8)).toEqual(Array(8).fill(0));
    },
  );

  it('draws nothing below the image', () => {
    const image = new Uint32Array(16);
    putGlyph(image, 4, glyph, 0, 3);

    expect(strengths(image)).toEqual([...Array(12).fill(0), 10, 20, 0, 0]);
    expect(image).toHaveLength(16);
  });
});

describe('createDust', () => {
  afterEach(() => vi.restoreAllMocks());

  /** An atlas of two characters, a space and one with ink, in cells of 4 pixels. */
  const atlas = () => buildAtlas(8, { columns: 2, rows: 2 }, '#000', 8, { charset: ' #' });
  const INK = ink(200);
  /** A dot at (1, 1) of the second character, in each of its 16 places between pixels. */
  const dot = (x: number, y: number) => (x === 8 && y % 7 === 1 ? INK : 0);
  const SIZE = 16;

  /** Starts the dust and returns a way to see which pixels a frame has. */
  function setUp(options: Parameters<typeof fakeCanvas>[0] = { inkAt: dot }) {
    const { contextFor } = fakeCanvas(options);
    const dust = createDust(SIZE, atlas());
    const target = contextFor(document.createElement('canvas'));
    const painted = () => {
      const created: ImageData[] = [];
      const spy = vi.mocked(HTMLCanvasElement.prototype.getContext);
      for (const result of spy.mock.results) {
        const context = result.value as unknown as FakeContext | null;
        for (const call of context?.named('putImageData') ?? []) created.push(call.args[0] as ImageData);
      }
      const data = created.at(-1)?.data;
      if (!data) throw new Error('nothing was painted');
      return [...new Uint32Array(data.buffer).entries()]
        .filter(([, pixel]) => pixel !== 0)
        .map(([i]) => [i % SIZE, Math.floor(i / SIZE)]);
    };
    return { dust, target, painted };
  }

  it('writes a character at its place and shows the frame on a canvas', () => {
    const { dust, target, painted } = setUp();
    if (!dust) throw new Error('no dust');

    dust.clear();
    dust.put(1, 3, 5);
    dust.drawOn(target);

    expect(painted()).toEqual([[4, 6]]);
    expect(target.named('drawImage')).toHaveLength(1);
  });

  it('writes nothing for a space, and clears the previous frame', () => {
    const { dust, target, painted } = setUp();
    if (!dust) throw new Error('no dust');
    dust.put(1, 3, 5);

    dust.clear();
    dust.put(0, 3, 5);
    dust.drawOn(target);

    expect(painted()).toEqual([]);
  });

  it('gives up where the browser does not let the canvas be read', () => {
    expect(setUp({ unreadable: true }).dust).toBeNull();
  });

  it('gives up when what is read is not what was drawn', () => {
    expect(setUp({ inkAt: () => INK }).dust).toBeNull();
  });
});
