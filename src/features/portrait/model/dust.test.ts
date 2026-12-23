import { describe, expect, it } from 'vitest';
import { glyphOf, putGlyph } from './dust';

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
