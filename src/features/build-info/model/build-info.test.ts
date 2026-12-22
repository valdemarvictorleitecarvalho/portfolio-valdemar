import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { buildInfo } from '../index.server';

const now = new Date('2026-12-23T01:30:00Z');

describe('buildInfo', () => {
  it('uses the commit the host is building', () => {
    const info = buildInfo('en', { VERCEL_GIT_COMMIT_SHA: '0123456789abcdef0123456789abcdef01234567' }, now);

    expect(info.commit).toBe('0123456');
    expect(info.address).toMatch(/\/commit\/0123456789abcdef0123456789abcdef01234567$/);
  });

  it('asks git when it is built anywhere else', () => {
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

    expect(buildInfo('en', {}, now).commit).toBe(head.slice(0, 7));
  });

  it('writes the date of Campina Grande in the language of the page', () => {
    // It is already the 23rd in London, but still the 22nd in Brazil.
    expect(buildInfo('en', {}, now).date).toBe('December 22, 2026');
    expect(buildInfo('pt-br', {}, now).date).toBe('22 de dezembro de 2026');
  });
});
