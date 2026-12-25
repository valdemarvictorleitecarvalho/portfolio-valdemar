import { describe, expect, it } from 'vitest';
import { scramble } from './scramble';

describe('scramble', () => {
  it('gives each cell one letter, always the same', () => {
    expect(scramble(3, 7)).toBe(scramble(3, 7));
    expect(scramble(3, 7)).toMatch(/^[A-Z]$/);
    expect(new Set(Array.from({ length: 50 }, (_, x) => scramble(x, 0))).size).toBeGreaterThan(5);
  });
});
