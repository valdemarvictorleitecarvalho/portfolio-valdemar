import { describe, expect, it } from 'vitest';
import { lettering } from './lettering';

describe('lettering', () => {
  it('fills the stretch with its name, on every line', () => {
    const { words } = lettering('VTEX LAB', 0.1, 2, false);
    expect(words).toHaveLength(44);
    expect(words.startsWith('VTEX\u00a0LAB\u00a0VTEX')).toBe(true);
  });

  it('writes what is ahead with fewer letters', () => {
    expect(lettering('UFCG', 0.1, 1, true).words.slice(0, 7)).toBe('U\u00a0F\u00a0C\u00a0G');
  });

  it('stirs only the letters of the name, always in the same way', () => {
    const first = lettering('TIABETE', 0.2, 4, false);
    expect(first.stirred).toBe(lettering('TIABETE', 0.2, 4, false).stirred);
    expect(first.stirred).not.toBe(first.words);
    expect(new Set(first.stirred)).toEqual(new Set('TIABE\u00a0'));
  });
});
