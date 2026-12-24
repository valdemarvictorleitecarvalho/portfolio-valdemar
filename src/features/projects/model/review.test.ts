import { describe, expect, it } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { pageFor } from '../index.server';
import { marksOf, stepAt } from './review';

describe('stepAt', () => {
  it('splits the way through the stage evenly between the steps', () => {
    expect([0, 0.19, 0.21, 0.99].map((progress) => stepAt(progress, 5))).toEqual([0, 0, 1, 4]);
  });

  it('stays on the first and on the last step outside the stage', () => {
    expect([stepAt(-1, 6), stepAt(1, 6), stepAt(3, 6)]).toEqual([0, 5, 5]);
  });
});

describe('marksOf', () => {
  const code = [{ line: 'a', defect: 'logic' }, { line: 'b' }, { line: 'c', defect: 'check' }, { line: 'd' }];

  it('tells what was found, what passed, what was a false alarm and what is healthy', () => {
    expect(marksOf(code, { found: [0], noise: [1] })).toEqual(['found', 'noise', 'passed', undefined]);
  });
});

describe.each(enabledLocales)('the review of VSentinel in %s', (locale) => {
  const review = pageFor(locale, 'vsentinel')?.review;

  it('has one defect of each of the eight categories', () => {
    const defects = review?.code.flatMap(({ defect }) => (defect ? [defect] : [])) ?? [];
    expect(defects).toHaveLength(8);
    expect(new Set(defects).size).toBe(8);
  });

  it('has a moment of the sheet for every step, and ends judged', () => {
    const scenarios = review?.scenarios ?? [];
    expect(scenarios.map(({ steps }) => steps.length)).toEqual([6, 5]);
    expect(scenarios.map(({ steps }) => steps.at(-1)?.moment.judged)).toEqual([true, true]);
  });
});
