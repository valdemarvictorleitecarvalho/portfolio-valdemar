import { describe, expect, it } from 'vitest';
import { catalog, coverDrawn, fromMemory, opened, rows, search, seat, shown } from './vault';

describe('search', () => {
  const tables = [
    { name: 'fact_sales_daily', owner: 'finance' },
    { name: 'dim_stores', owner: 'sales_team' },
    { name: 'stg_clicks', owner: 'marketing' },
  ];

  it('answers by the name of the table or of who takes care of it', () => {
    expect(search(tables, ' SALES ')).toEqual([0, 1]);
  });

  it('answers nothing to nothing', () => {
    expect(search(tables, '  ')).toEqual([]);
  });

  it('has exactly one table for the name of the story (CA1)', () => {
    const all = catalog('fact_sales_daily');
    expect(all.length).toBeGreaterThan(200);
    expect(search(all, 'fact_sales_daily')).toHaveLength(1);
  });
});

describe('shown', () => {
  it.each([
    ['half a link', ['Two groups.\n', 'See [sales](/groups/']],
    ['half the name of a link', ['Two groups.\n', 'See [sal']],
    ['half a code word', ['Two groups.\n', 'Join `sales_']],
    ['an unfinished item of a list', ['Two groups.\n', '- the first']],
  ])('holds back %s (CA4)', (_, pieces) => {
    expect(shown(pieces, 2)).toBe('Two groups.\n');
  });

  it('shows a piece once what it opened is closed', () => {
    const pieces = ['See [sales](/groups/', 'sales) and `it', '`.'];
    expect(shown(pieces, 1)).toBe('');
    expect(shown(pieces, 3)).toBe('See [sales](/groups/sales) and `it`.');
  });
});

describe('opened', () => {
  const others = ['dim_stores', 'dim_products'];

  it('opens every table of the group, or only the one asked for (CA2)', () => {
    expect(opened('group', 'fact', others)).toEqual(['fact', 'dim_stores', 'dim_products']);
    expect(opened('table', 'fact', others)).toEqual(['fact']);
  });
});

describe('fromMemory', () => {
  it('keeps a list for twenty minutes, and a request for access clears it (CA5)', () => {
    expect(fromMemory(19, 20, false)).toBe(true);
    expect(fromMemory(20, 20, false)).toBe(false);
    expect(fromMemory(1, 20, true)).toBe(false);
  });
});

describe('seat', () => {
  it('puts 1,109 people in 250 groups of four or five (CA6)', () => {
    const sizes = Array.from({ length: 250 }, () => 0);
    const taken = new Set<string>();
    for (let person = 0; person < 1109; person++) {
      const { group, place } = seat(person, 1109, 250);
      sizes[group] = (sizes[group] ?? 0) + 1;
      taken.add(`${group}:${place}`);
    }
    expect([...new Set(sizes)].sort((a, b) => a - b)).toEqual([4, 5]);
    expect(taken.size).toBe(1109);
  });
});

describe('rows', () => {
  it('invents one row for each day, the newest first', () => {
    const [first, second] = rows(2);
    expect(first?.[0]).toBe('2026-12-23');
    expect(second?.[0]).toBe('2026-12-22');
    expect(first).toHaveLength(4);
  });
});

describe('coverDrawn', () => {
  it('leaves the name covered as it enters, and uncovered before the middle of the window', () => {
    expect(coverDrawn(900, 100, 1000)).toBe(0);
    expect(coverDrawn(550, 100, 1000)).toBe(1);
  });
});
