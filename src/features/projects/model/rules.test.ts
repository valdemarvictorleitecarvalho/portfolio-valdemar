import { describe, expect, it } from 'vitest';
import { rules } from './rules';

describe('the rules of the shortener on the page', () => {
  it('writes codes of at least six characters, one for each address', () => {
    const first = rules.save(rules.start(0, []), 'https://example.com/a');
    const second = rules.save(first.memory, 'https://example.com/b');

    expect(first.result.code.length).toBeGreaterThanOrEqual(6);
    expect(second.result.code).not.toBe(first.result.code);
  });
});
