import { describe, expect, it } from 'vitest';
import * as pieces from '../data/map.generated';
import { places } from '../data/places';
import { crossedBy, decodeMap, encodeMap, placeOn, STATES, type State } from './map';

const stateAt = (grid: (typeof pieces)['desktop'], place: { latitude: number; longitude: number }) => {
  const { x, y } = placeOn(grid, place);
  const [column, row] = [Math.floor(x * grid.columns), Math.floor(y * grid.rows)];
  return decodeMap(grid).find((cell) => cell.x === column && cell.y === row)?.state;
};

describe('the grid of the map', () => {
  it('unpacks what it packed', () => {
    const states: (State | null)[] = [null, null, 'PB', 'PB', 'PB', 'TO', null, 'AC'];
    const grid = { columns: 4, rows: 2, west: 0, east: 1, north: 1, south: 0, cells: encodeMap(states) };

    expect(grid.cells).toBe('2.3Oa.A');
    expect(decodeMap(grid).map(({ x, y, state }) => `${x},${y} ${state}`)).toEqual([
      '2,0 PB',
      '3,0 PB',
      '0,1 PB',
      '1,1 TO',
      '3,1 AC',
    ]);
  });

  it.each(['desktop', 'phone'] as const)('has every state and the cities in theirs, for a %s', (name) => {
    const grid = { desktop: pieces.desktop, phone: pieces.phone }[name];

    // The Federal District is smaller than a character on a phone.
    const found = new Set(decodeMap(grid).map(({ state }) => state));
    expect(STATES.filter((state) => !found.has(state) && state !== 'DF')).toEqual([]);
    expect(stateAt(grid, places['sao-paulo'])).toBe('SP');
    expect(stateAt(grid, places.home)).toBe('PB');
  });

  it('shows both cities of the first trip inside the lens', () => {
    for (const place of [places.home, places['joao-pessoa']]) {
      const { x, y } = placeOn(pieces.paraiba, place);
      expect(Math.min(x, y)).toBeGreaterThan(0.1);
      expect(Math.max(x, y)).toBeLessThan(0.9);
    }
  });
});

describe('crossedBy', () => {
  it('finds the states on the way to São Paulo, in order', () => {
    const found = crossedBy(pieces.desktop, places.home, places['sao-paulo']);

    expect(found.map(({ state }) => state)).toEqual(['PB', 'PE', 'AL', 'SE', 'BA', 'MG', 'SP']);
    expect(found[0]?.at).toBe(0);
    expect(found.map(({ at }) => at)).toEqual(found.map(({ at }) => at).sort((a, b) => a - b));
  });
});
