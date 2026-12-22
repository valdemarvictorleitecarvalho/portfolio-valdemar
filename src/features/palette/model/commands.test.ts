import { describe, expect, it } from 'vitest';
import { type Command, isAutofix, move, search } from './commands';

const command = (label: string, keywords?: string): Command => ({
  id: label,
  label,
  group: 'Go to',
  keywords,
  run: () => {},
});
const commands = [command('Switch theme', 'dark light'), command('Experiência'), command('The work')];
const labels = (query: string) => search(commands, query).map(({ label }) => label);

describe('search', () => {
  it('shows everything before the visitor types', () => {
    expect(labels('  ')).toHaveLength(3);
  });

  it('ignores accents and case, and looks at the keywords', () => {
    expect(labels('EXPERIENCIA')).toEqual(['Experiência']);
    expect(labels('dark')).toEqual(['Switch theme']);
  });

  it('needs every word, and prefers what starts with the search', () => {
    expect(labels('theme dark')).toEqual(['Switch theme']);
    expect(labels('theme moon')).toEqual([]);
    expect(labels('the')[0]).toBe('The work');
  });
});

it('goes around the list in both directions', () => {
  expect(move(2, 1, 3)).toBe(0);
  expect(move(0, -1, 3)).toBe(2);
  expect(move(0, 1, 0)).toBe(0);
});

it('knows the command of the bot', () => {
  expect(isAutofix('/autofix')).toBe(true);
  expect(isAutofix(' /autofix plan')).toBe(true);
  expect(isAutofix('autofix')).toBe(false);
  expect(isAutofix('/autofixed')).toBe(false);
});
