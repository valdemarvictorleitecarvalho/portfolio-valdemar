import { describe, expect, it } from 'vitest';
import { smoothCurve } from './curve';

describe('smoothCurve', () => {
  const day = smoothCurve([
    [0, 100],
    [10, 160],
    [20, 160],
    [30, 90],
  ]);

  it('passes through every point, and is flat outside of them', () => {
    expect([0, 10, 20, 30].map(day)).toEqual([100, 160, 160, 90]);
    expect([day(-5), day(99)]).toEqual([100, 90]);
  });

  it('never invents a peak that is not in the points', () => {
    for (let x = 0; x <= 30; x += 0.25) {
      expect(day(x)).toBeLessThan(160.001);
      expect(day(x)).toBeGreaterThan(89.999);
    }
  });

  it('has no corners', () => {
    const slope = (x: number) => (day(x + 0.01) - day(x - 0.01)) / 0.02;
    for (const x of [10, 20]) expect(Math.abs(slope(x + 0.1) - slope(x - 0.1))).toBeLessThan(1);
  });
});
