import { describe, expect, it } from 'vitest';
import { decodeGrid, encodeTones, WALL } from './grid';

describe('grid', () => {
  it('survives the trip through the compact text, leaving the wall out', () => {
    const cells = encodeTones([0, WALL, 14, 7, WALL, 3]);

    expect(decodeGrid({ columns: 3, rows: 2, cells })).toEqual([
      { x: 0, y: 0, tone: 0 },
      { x: 2, y: 0, tone: 1 },
      { x: 0, y: 1, tone: 0.5 },
      { x: 2, y: 1, tone: 3 / 14 },
    ]);
  });

  it('packs two cells per byte', () => {
    expect(atob(encodeTones(new Array(100).fill(5)))).toHaveLength(50);
  });
});
