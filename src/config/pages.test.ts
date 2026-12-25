import { describe, expect, it } from 'vitest';
import { addresses, pages } from './pages';

describe('pages', () => {
  it('has the home, a page for each project with one, and the page about the site', () => {
    const found = pages();

    expect(found[0]).toBe('');
    expect(found.at(-1)).toBe('about-this-site/');
    expect(found).toContain('work/vsentinel/');
    expect(found.slice(1, -1).every((page) => /^work\/[a-z-]+\/$/.test(page))).toBe(true);
  });

  it('gives every page one address in every language, English without a prefix', () => {
    const found = addresses();

    expect(found).toHaveLength(pages().length * 3);
    expect(new Set(found).size).toBe(found.length);
    for (const address of ['/', '/pt-br/', '/es/about-this-site/', '/work/tiabete/'])
      expect(found).toContain(address);
  });
});
