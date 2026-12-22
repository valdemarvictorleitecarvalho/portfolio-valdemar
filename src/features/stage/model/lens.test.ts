import { describe, expect, it } from 'vitest';
import { follow, lensTarget } from './lens';

describe('follow', () => {
  it('lands in the same place at 60 and at 120 frames per second', () => {
    const once = follow(0, 100, 1 / 60, 0.08);
    const twice = follow(follow(0, 100, 1 / 120, 0.08), 100, 1 / 120, 0.08);

    expect(twice).toBeCloseTo(once, 6);
  });

  it('covers most of the way in one time constant and never overshoots', () => {
    expect(follow(0, 100, 0.08, 0.08)).toBeCloseTo(63.2, 1);
    expect(follow(0, 100, 60, 0.08)).toBeLessThanOrEqual(100);
  });
});

describe('lensTarget', () => {
  const rest = { x: 700, y: 400 };
  const pointer = { x: 10, y: 20 };

  it('rests on the eye until a pointer arrives, and after it leaves', () => {
    expect(lensTarget({ pointer: null, idleFor: 0, rest })).toEqual({ ...rest, resting: true });
  });

  it('follows the pointer, and goes back to rest when it stops for a while', () => {
    expect(lensTarget({ pointer, idleFor: 1, rest })).toEqual({ ...pointer, resting: false });
    expect(lensTarget({ pointer, idleFor: 7, rest })).toEqual({ ...rest, resting: true });
  });
});
