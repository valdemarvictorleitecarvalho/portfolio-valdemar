import { describe, expect, it } from 'vitest';
import { LAYERS } from './about-text';
import { cornerOf, placeOf, sceneAt, VIEW } from './exploded';

describe('cornerOf', () => {
  it('finds the corner of the flat screen when nothing is apart', () => {
    const corner = cornerOf(0, { open: 0, turn: 0 });
    expect(corner.x).toBeCloseTo(-VIEW.whole / 2);
    expect(corner.y).toBeCloseTo((-VIEW.whole * VIEW.height) / 2);
  });

  it('keeps the first layer above the others', () => {
    const tops = LAYERS.map((_, layer) => cornerOf(layer, { open: 1, turn: 0 }).y);
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    expect(new Set(tops).size).toBe(LAYERS.length);
  });

  it('agrees with the matrix of the browser', () => {
    // perspective(300px) rotateX(57deg) rotateZ(-30deg) scale(0.72) translateZ(40px) over the corner (-50, -31.5).
    const corner = cornerOf(0, { open: 1, turn: 0 });
    expect(corner.x * 100).toBeCloseTo(-45.62, 1);
    expect(corner.y * 100).toBeCloseTo(-36.95, 1);
  });
});

describe('sceneAt', () => {
  it('starts in one piece and ends on the last layer', () => {
    expect(sceneAt(0)).toEqual({ open: 0, layer: -1 });
    expect(sceneAt(1)).toEqual({ open: 1, layer: LAYERS.length - 1 });
  });

  it('gives each layer its turn, in order', () => {
    expect(LAYERS.map((_, layer) => sceneAt(placeOf(layer)).layer)).toEqual([0, 1, 2, 3, 4]);
  });
});
