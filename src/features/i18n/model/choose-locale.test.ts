import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chooseLocale } from './choose-locale';

describe('chooseLocale', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubGlobal('navigator', { languages: ['pt-BR'] });
    localStorage.clear();
  });

  it('remembers a language that differs from the one of the browser', () => {
    chooseLocale('en');
    expect(localStorage.getItem('locale')).toBe('en');
  });

  it('forgets the choice when it is the one of the browser again', () => {
    chooseLocale('en');
    chooseLocale('pt-br');
    expect(localStorage.getItem('locale')).toBeNull();
  });
});
