import { describe, expect, it } from 'vitest';
import { bladeDrawn, gone, isComplete, razorDrawn, reached, shortener, slugAt, slugDrawn } from './cut';

const encode = (id: number) => `code${id}`;

describe('shortener', () => {
  it('counts one more for a new address, and stores both directions (CA1)', () => {
    const { memory, result } = shortener(encode).save({ counter: 10, links: [] }, 'https://a.dev');
    expect(result).toEqual({ code: 'code11', existed: false });
    expect(memory).toEqual({ counter: 11, links: [['code11', 'https://a.dev']] });
  });

  it('keeps the code of an address that it already has (CA1)', () => {
    const rules = shortener(encode);
    const first = rules.save({ counter: 10, links: [] }, 'https://a.dev').memory;
    const again = rules.save(first, 'https://a.dev');
    expect(again.result).toEqual({ code: 'code11', existed: true });
    expect(again.memory).toBe(first);
  });

  it('starts with the newest first', () => {
    const memory = shortener(encode).start(10, ['https://a.dev', 'https://b.dev']);
    expect(memory.counter).toBe(12);
    expect(memory.links.map(([code]) => code)).toEqual(['code12', 'code11']);
  });
});

describe('isComplete', () => {
  it('asks for http or https and a domain (CA2)', () => {
    expect(isComplete('https://exemplo.com/a')).toBe(true);
    expect(isComplete('http://exemplo.com')).toBe(true);
    expect(isComplete('exemplo.com')).toBe(false);
    expect(isComplete('ftp://exemplo.com')).toBe(false);
    expect(isComplete('https://localhost')).toBe(false);
    expect(isComplete('')).toBe(false);
  });
});

describe('the cuts', () => {
  it('cuts the address first, and then brings the name to the margin', () => {
    expect(slugAt(0)).toEqual({ cut: 0, held: 1 });
    expect(slugAt(0.55)).toMatchObject({ held: 1 });
    expect(slugAt(0.65).cut).toBe(1);
    expect(slugAt(1)).toEqual({ cut: 1, held: 0 });
  });

  it('lets the letters fall one after the other', () => {
    expect(gone(0, 0, 20)).toBe(0);
    expect(gone(0.5, 0, 20)).toBe(1);
    expect(gone(0.5, 15, 20)).toBe(0);
    expect(gone(1, 14, 20)).toBe(1);
  });

  it('counts how many characters the blade has passed', () => {
    expect([reached(0, 10), reached(0.54, 10), reached(2, 10)]).toEqual([0, 5, 10]);
  });

  it('goes from nothing to all while the element climbs the window', () => {
    for (const drawn of [slugDrawn, razorDrawn, bladeDrawn]) {
      expect(drawn(1000, 100, 1000)).toBe(0);
      expect(drawn(0, 100, 1000)).toBe(1);
    }
  });
});
