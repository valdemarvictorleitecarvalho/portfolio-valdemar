import { describe, expect, it } from 'vitest';
import { decodeMap } from '../src/features/field/model/map';
import { reader, writeMap } from './generate-map';

type Point = [number, number];
const square = (west: number, south: number, side: number): Point[] => [
  [west, south],
  [west + side, south],
  [west + side, south + side],
  [west, south + side],
  [west, south],
];

/** Paraiba (25) with a hole where the Federal District (53) lies, and Para (15) in two separate pieces. */
const stateAt = reader({
  features: [
    {
      properties: { codarea: '25' },
      geometry: { type: 'Polygon', coordinates: [square(0, 0, 10), square(4, 4, 2)] },
    },
    { properties: { codarea: '53' }, geometry: { type: 'Polygon', coordinates: [square(4.5, 4.5, 1)] } },
    {
      properties: { codarea: '15' },
      geometry: { type: 'MultiPolygon', coordinates: [[square(20, 0, 2)], [square(30, 0, 2)]] },
    },
  ],
});

describe('reader', () => {
  it('leaves a hole out of the state around it', () => {
    expect(stateAt(1, 1)).toBe('PB');
    expect(stateAt(4.2, 4.2)).toBeNull();
    expect(stateAt(5, 5)).toBe('DF');
  });

  it('finds a state in each of its pieces, and nothing between them', () => {
    expect([stateAt(21, 1), stateAt(31, 1), stateAt(26, 1)]).toEqual(['PA', 'PA', null]);
  });
});

describe('writeMap', () => {
  it('writes the states row by row from the north, and moves the south edge to whole rows', () => {
    const map = writeMap(stateAt, { west: 0, east: 10, north: 10, south: 0, columns: 10 });
    const cells = decodeMap(map);
    const rowHeight = (map.north - map.south) / map.rows;

    expect(map.columns).toBe(10);
    expect(rowHeight).toBeCloseTo(Math.cos((14 * Math.PI) / 180) * 1.865);
    expect(cells.filter(({ y }) => y === 0)).toHaveLength(10);
    expect(new Set(cells.map(({ state }) => state))).toEqual(new Set(['PB', 'DF']));
  });
});
