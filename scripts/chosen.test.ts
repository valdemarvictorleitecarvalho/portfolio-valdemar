import { describe, expect, it } from 'vitest';
import { chosen } from './chosen';

describe('chosen', () => {
  it('takes everything when no name was asked for', () => {
    expect(chosen(['a', 'b'], undefined, 'project')).toEqual(['a', 'b']);
  });

  it('takes the one asked for', () => {
    expect(chosen(['a', 'b'], 'b', 'project')).toEqual(['b']);
  });

  it('stops at a name that does not exist, so a typo never looks like a success', () => {
    expect(() => chosen(['a', 'b'], 'c', 'project')).toThrow('There is no project "c". There is: a, b');
  });
});
