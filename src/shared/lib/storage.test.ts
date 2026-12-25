import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firstInVisit, forgetPreference, readPreference, savePreference } from './storage';

const blocked = () => {
  throw new Error('blocked');
};

describe('preferences', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves, reads and forgets', () => {
    savePreference('key', 'value');
    expect(readPreference('key')).toBe('value');
    forgetPreference('key');
    expect(readPreference('key')).toBeNull();
  });

  it('knows the first time of a visit', () => {
    expect(firstInVisit('seen')).toBe(true);
    expect(firstInVisit('seen')).toBe(false);
  });

  it('never fails when the browser blocks storage', () => {
    const storage = { getItem: blocked, setItem: blocked, removeItem: blocked };
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('sessionStorage', storage);

    expect(readPreference('key')).toBeNull();
    expect(() => savePreference('key', 'value')).not.toThrow();
    expect(() => forgetPreference('key')).not.toThrow();
    expect(firstInVisit('seen')).toBe(true);
  });
});
