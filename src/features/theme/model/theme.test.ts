import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chooseTheme, currentTheme, resolveTheme, subscribeToTheme, themeScript } from './theme';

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

describe('a choice that cannot be saved', () => {
  it('still holds for the visit when the system changes', () => {
    let changed = () => {};
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, listener: () => void) => {
        changed = listener;
      },
      removeEventListener: () => {},
    }));
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    const stop = subscribeToTheme(() => {});

    chooseTheme('dark');
    changed();

    expect(currentTheme()).toBe('dark');
    stop();
  });
});

describe('choosing what the system already asks for', () => {
  const system = { matches: false, addEventListener: () => {}, removeEventListener: () => {} };

  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubGlobal('matchMedia', () => system);
    localStorage.clear();
  });

  it('keeps a choice that differs from the system', () => {
    chooseTheme('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('forgets the choice, so the page follows the system again', () => {
    chooseTheme('dark');
    chooseTheme('light');
    expect(localStorage.getItem('theme')).toBeNull();
  });
});

it('follows a change of the system once, however many ask to be told', () => {
  const system = new Set<() => void>();
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: (_: string, listener: () => void) => system.add(listener),
    removeEventListener: (_: string, listener: () => void) => system.delete(listener),
  }));
  localStorage.clear();
  const listeners = [vi.fn(), vi.fn(), vi.fn()];
  const stops = listeners.map(subscribeToTheme);

  for (const change of system) change();
  for (const listener of listeners) expect(listener).toHaveBeenCalledTimes(1);

  for (const stop of stops) stop();
  expect(system.size).toBe(0);
  vi.unstubAllGlobals();
});
