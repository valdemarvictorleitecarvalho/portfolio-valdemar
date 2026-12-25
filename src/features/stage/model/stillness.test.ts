import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('stillness', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it('stops and resumes, and remembers it', async () => {
    const { isStill, toggleStillness } = await import('./stillness');
    expect(isStill()).toBe(false);
    toggleStillness();
    expect(isStill()).toBe(true);
    expect(localStorage.getItem('stage')).toBe('still');
    toggleStillness();
    expect(localStorage.getItem('stage')).toBe('moving');
  });

  it('starts still when that was saved', async () => {
    localStorage.setItem('stage', 'still');
    const { isStill } = await import('./stillness');
    expect(isStill()).toBe(true);
  });
});
