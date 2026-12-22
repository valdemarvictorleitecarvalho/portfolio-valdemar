import { describe, expect, it } from 'vitest';
import { lines, stations } from '../data/map';
import { laneAt, linesAt, MAP, marks, routeOf } from './routes';

describe('routeOf', () => {
  it('goes straight on the same lane', () => {
    expect(
      routeOf([
        ['typescript', 1],
        ['react', 1],
      ]),
    ).toBe(`M12 ${laneAt(1)}H176`);
  });

  it('changes lanes with a turn of 45 degrees', () => {
    const [, ...turns] =
      routeOf([
        ['vite', 2],
        ['nestjs', 3],
      ]).match(/[\d.]+/g) ?? [];
    const [, fromX, toX, toY] = turns.map(Number);
    expect((toX ?? 0) - (fromX ?? 0)).toBe((toY ?? 0) - laneAt(2));
  });
});

describe('the map', () => {
  it('has no station without a line, and keeps every mark inside the drawing', () => {
    for (const { id, x, top, bottom, labelY } of marks) {
      expect(linesAt(id).length, id).toBeGreaterThan(0);
      expect(x).toBeLessThanOrEqual(MAP.width);
      expect(Math.min(top, labelY)).toBeGreaterThan(0);
      expect(Math.max(bottom, labelY)).toBeLessThan(MAP.height);
    }
  });

  it('always goes to the right, so that the pen can draw a line from its start to its end', () => {
    for (const { id, stops } of lines) {
      const columns = stops.map(([station]) => stations[station].x);
      expect(columns, id).toEqual([...columns].sort((a, b) => a - b));
    }
  });

  it('never makes a line look like it stops where it does not', () => {
    for (const { id, x, top, bottom } of marks) {
      const stopping = linesAt(id).map((line) => line.id);
      for (const line of lines) {
        if (stopping.includes(line.id)) continue;
        // Lanes of the line on both sides of the station.
        line.stops.forEach(([station, lane], i) => {
          const before = line.stops[i - 1];
          if (!before || stations[before[0]].x >= x || stations[station].x <= x) return;
          const passes = [laneAt(lane), laneAt(before[1])];
          expect(
            passes.every((y) => y < top || y > bottom),
            `${line.id} at ${id}`,
          ).toBe(true);
        });
      }
    }
  });
});
