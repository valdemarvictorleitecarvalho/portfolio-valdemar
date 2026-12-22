import { describe, expect, it } from 'vitest';
import { desktop } from '../data/portrait.generated';
import { coarsen } from './coarsen';
import { decodeGrid, encodeTones, WALL } from './grid';

describe('coarsen', () => {
  it('averages the cells under each character', () => {
    const grid = { columns: 4, rows: 2, cells: encodeTones([0, 14, 7, 7, 0, 14, 7, 7]) };
    expect(coarsen(grid, 2).cells).toEqual([
      { x: 0, y: 0, tone: 0.5 },
      { x: 1, y: 0, tone: 0.5 },
    ]);
  });

  it('leaves out what is mostly wall', () => {
    const grid = { columns: 4, rows: 2, cells: encodeTones([WALL, WALL, 7, 7, WALL, 3, 7, WALL]) };
    expect(coarsen(grid, 2).cells.map(({ x }) => x)).toEqual([1]);
  });

  it('gives back the same face when nothing is reduced', () => {
    expect(coarsen(desktop, desktop.columns).cells).toEqual(decodeGrid(desktop));
  });
});
