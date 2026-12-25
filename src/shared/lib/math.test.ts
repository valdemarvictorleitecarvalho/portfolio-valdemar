import { describe, expect, it } from 'vitest';
import { clamp, progress, radians, smoothstep } from './math';

describe('clamp', () => {
  it('keeps a value between 0 and 1, or between the given ends', () => {
    expect([clamp(-1), clamp(0.5), clamp(2)]).toEqual([0, 0.5, 1]);
    expect(clamp(9, 1, 5)).toBe(5);
  });
});

it('says how far a value is from one end to the other', () => {
  expect([progress(5, 10, 20), progress(15, 10, 20), progress(25, 10, 20)]).toEqual([0, 0.5, 1]);
});

it('eases both ends of a movement, and never leaves them', () => {
  expect([smoothstep(-1), smoothstep(0.25), smoothstep(0.5), smoothstep(2)]).toEqual([0, 0.15625, 0.5, 1]);
});

it('turns degrees into radians', () => {
  expect(radians(180)).toBe(Math.PI);
});
