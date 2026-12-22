import { describe, expect, it } from 'vitest';
import { assembleCell, scramble } from './assembly';

const orders = Array.from({ length: 200 }, (_, i) => scramble(i, 3));

describe('assembleCell', () => {
  it('starts empty and ends with every character in place', () => {
    for (const order of orders) {
      expect(assembleCell(order, 0)).toBe(0);
      expect(assembleCell(order, 1)).toBe(1);
    }
  });

  it('fills in a scattered order, not line by line', () => {
    const settled = orders.filter((order) => assembleCell(order, 0.85) === 1).length;

    expect(settled).toBeGreaterThan(20);
    expect(settled).toBeLessThan(180);
  });
});

describe('scramble', () => {
  it('is stable for a cell and spread between 0 and 1', () => {
    expect(scramble(4, 9)).toBe(scramble(4, 9));
    expect(Math.min(...orders)).toBeLessThan(0.1);
    expect(Math.max(...orders)).toBeGreaterThan(0.9);
    expect(orders.every((order) => order >= 0 && order < 1)).toBe(true);
  });
});
