import { describe, expect, it } from 'vitest';
import { cook, lastBefore, rises, source, status, tracePath } from './glucose';

describe('status', () => {
  it.each([
    [69, 'low'],
    [70, 'inside'],
    [180, 'inside'],
    [181, 'high'],
  ])('reads %i against goals of 70 and 180 as %s (CA1)', (value, expected) => {
    expect(status(value, [70, 180])).toBe(expected);
  });
});

describe('source', () => {
  it('answers with the saved reading for five minutes, then with the sensor or what was written (CA2)', () => {
    expect(source(4, 5, false)).toBe('saved');
    expect(source(4, 5, true)).toBe('saved');
    expect(source(5, 5, false)).toBe('sensor');
    expect(source(5, 5, true)).toBe('written');
  });
});

describe('lastBefore', () => {
  const meals = [{ hour: 7.5 }, { hour: 12.75 }];

  it('is the latest meal up to an hour, and none before the first', () => {
    expect(lastBefore(meals, 13)).toBe(meals[1]);
    expect(lastBefore(meals, 12.75)).toBe(meals[1]);
    expect(lastBefore(meals, 7)).toBeUndefined();
  });
});

describe('cook', () => {
  const recipes = [
    { id: 'bowl', needs: ['chicken', 'carrot', 'chickpea'] },
    { id: 'salmon', needs: ['salmon', 'carrot'] },
    { id: 'toast', needs: ['egg', 'bread'] },
  ];

  it('sends the recipes with half of their ingredients or more, the fullest first (CA4)', () => {
    const cooked = cook(recipes, new Set(['egg', 'bread', 'carrot']));
    expect(cooked.phone.map(({ id }) => id)).toEqual(['toast', 'salmon']);
    expect(cooked.bank.map(({ id, has, goes }) => [id, has, goes])).toEqual([
      ['bowl', 1, false],
      ['salmon', 1, true],
      ['toast', 2, true],
    ]);
  });

  it('sends nothing from an empty pantry', () => {
    expect(cook(recipes, new Set()).phone).toEqual([]);
  });
});

describe('rises', () => {
  it('lifts exactly 102 of 447 strokes, spread from end to end (CA5)', () => {
    const lifted = Array.from({ length: 447 }, (_, i) => rises(i, 447, 102));
    expect(lifted.filter(Boolean)).toHaveLength(102);
    expect(lifted.slice(0, 10)).toContain(true);
    expect(lifted.slice(-10)).toContain(true);
  });
});

describe('tracePath', () => {
  it('goes from one lane to another, and breaks where a message is lost', () => {
    const path = tracePath(
      [
        { from: 0, to: 1 },
        { from: 1, to: 2, lost: true },
      ],
      { width: 200, height: 100 },
      4,
    );
    expect(path[0]).toBe('M0 13h30L70 38h30');
    expect(path[1]).toMatch(/^M100 38h20L150 /);
  });
});
