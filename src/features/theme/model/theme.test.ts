import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveTheme, themeScript } from './theme';

describe('resolveTheme', () => {
  it('prefers the saved choice over the system', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('follows the system when nothing valid is saved', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
    expect(resolveTheme('purple', true)).toBe('dark');
  });
});

describe('themeScript', () => {
  const run = (prefersDark: boolean) => {
    vi.stubGlobal('matchMedia', () => ({ matches: prefersDark }));
    new Function(themeScript)();
    return document.documentElement.dataset.theme;
  };

  beforeEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('applies the saved theme before the page paints', () => {
    localStorage.setItem('theme', 'dark');
    expect(run(false)).toBe('dark');
  });

  it('follows the system on a first visit', () => {
    expect(run(true)).toBe('dark');
    expect(run(false)).toBe('light');
  });

  it('still works when the browser blocks storage', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
    });
    expect(run(true)).toBe('dark');
  });
});
