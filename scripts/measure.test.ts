import { describe, expect, it } from 'vitest';
import { annotation, broken, median } from './measure';

const good = {
  performance: 97,
  accessibility: 100,
  'best-practices': 100,
  seo: 100,
  'largest-contentful-paint': 1500,
  'cumulative-layout-shift': 0,
  'total-blocking-time': 80,
};

it('takes the middle of the runs', () => {
  expect(median([90, 99, 95])).toBe(95);
});

describe('broken', () => {
  it('accepts a page inside every budget', () => {
    expect(broken(good)).toEqual([]);
  });

  it('says which budget was broken, and by how much (CA12)', () => {
    expect(broken({ ...good, performance: 90, 'largest-contentful-paint': 2500 })).toEqual([
      'performance is 90, under 95',
      'largest-contentful-paint is 2500, over 2000',
    ]);
  });
});

it('tells GitHub what broke, and how fast the machine was', () => {
  expect(annotation('/: performance is 90, under 95', 1234.6)).toBe(
    '::error title=Lighthouse::/: performance is 90, under 95. Speed of this machine: 1235',
  );
});
