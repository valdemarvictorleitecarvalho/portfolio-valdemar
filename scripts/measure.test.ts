import { describe, expect, it } from 'vitest';
import { annotation, broken, browserTests, budgetValue, median } from './measure';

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

describe('budgetValue', () => {
  const lhr = {
    categories: { performance: { score: 0.97 }, seo: { score: null } },
    audits: { 'largest-contentful-paint': { numericValue: 1234.5678 } },
  };

  it('reads a score to 100, and a time or a shift with three places', () => {
    expect(budgetValue(lhr, 'performance')).toBe(97);
    expect(budgetValue(lhr, 'largest-contentful-paint')).toBeCloseTo(1234.568, 3);
  });

  it('stops when Lighthouse did not measure, since a zero would pass every budget of time', () => {
    expect(() => budgetValue(lhr, 'total-blocking-time')).toThrow(/did not measure total-blocking-time/);
    expect(() => budgetValue(lhr, 'seo')).toThrow(/did not measure seo/);
  });
});

describe('browserTests', () => {
  it('reads the total of the list of Playwright', () => {
    expect(browserTests('  a.spec.ts\nTotal: 179 tests in 20 files')).toBe(179);
  });

  it('stops when the list has no total, so the site never says null tests', () => {
    expect(() => browserTests('')).toThrow(/how many browser tests/);
  });
});
