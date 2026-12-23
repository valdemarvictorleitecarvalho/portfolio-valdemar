import { describe, expect, it } from 'vitest';
import { easeInOut, easeOut, linear, ramp, track } from './timing';

describe('ramp', () => {
  it('goes from 0 to 1 between two moments, and stays there', () => {
    expect([0, 2, 3, 4, 9].map((now) => ramp(now, 2, 2, linear))).toEqual([0, 0, 0.5, 1, 1]);
  });

  it('starts fast when something answers, and slow when something moves across', () => {
    expect(ramp(0.25, 0, 1, easeOut)).toBeGreaterThan(0.6);
    expect(ramp(0.25, 0, 1, easeInOut)).toBeLessThan(0.1);
  });
});

describe('track', () => {
  const at = track({ x: 0, y: 10 }, [
    [1, 2, { x: 100 }],
    [5, 1, { x: 50, y: 0 }],
  ]);

  it('keeps each value until something moves it', () => {
    expect(at(0)).toEqual({ x: 0, y: 10 });
    expect(at(4)).toEqual({ x: 100, y: 10 });
    expect(at(9)).toEqual({ x: 50, y: 0 });
  });

  it('gives the same answer in any order, because it depends only on the moment', () => {
    const late = at(5.4);
    at(0);
    expect(at(5.4)).toEqual(late);
  });

  it('never jumps, even when a move starts before the last one ends', () => {
    const busy = track({ x: 0 }, [
      [0, 2, { x: 100 }],
      [1, 2, { x: 0 }],
    ]);
    for (let now = 0; now < 4; now += 0.01) {
      expect(Math.abs(busy(now + 0.01).x - busy(now).x)).toBeLessThan(5);
    }
  });
});
