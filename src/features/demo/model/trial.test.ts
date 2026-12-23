import { expect, it } from 'vitest';
import { createTrial } from './trial';

const feed = (steps: number[]) => {
  const fails = createTrial();
  return steps.map((step) => fails(step)).includes(true);
};

it('gives up on a device that draws under 20 images per second', () => {
  expect(feed(Array(60).fill(0.05))).toBe(true);
});

it('forgives a slow start, and never gives up later', () => {
  expect(feed([...Array(12).fill(0.05), ...Array(48).fill(1 / 60)])).toBe(false);
  expect(feed([...Array(60).fill(1 / 30), ...Array(200).fill(0.05)])).toBe(false);
});
