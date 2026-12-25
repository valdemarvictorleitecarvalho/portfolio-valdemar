import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALWAYS, BY_FEATURE, importersOf, specsFor } from './affected';

const uses = { portrait: ['field'], field: [], about: [], i18n: ['about', 'field', 'portrait'] };
const of = (...changed: string[]) => specsFor(changed, uses);

const byName = (a: string, b: string) => a.localeCompare(b);

describe('specsFor', () => {
  it('runs nothing in the browser for what the browser never sees', () => {
    expect(
      of('README.md', 'docs/plans/x.md', 'src/features/about/model/a.test.ts', 'docs/adr/0001.md'),
    ).toEqual([]);
    expect(of('scripts/measure.ts')).toEqual([]);
  });

  it('runs the specs of a feature, of whoever imports it, and the ones that cross the site', () => {
    // The page about the site is already among the ones that always run.
    expect(of('src/features/about/components/about.tsx')).toEqual([...ALWAYS].toSorted(byName));
    expect(of('src/features/portrait/model/face.ts')).toEqual(
      expect.arrayContaining(['portrait', 'lens', 'field']),
    );
  });

  it('runs a spec that changed', () => {
    expect(of('e2e/theme.spec.ts')).toEqual([...ALWAYS, 'theme'].toSorted(byName));
  });

  // Only what is known to be narrow is narrowed. A doubt costs minutes, and a wrong guess costs a bug.
  it.each([
    'src/shared/lib/math.ts',
    'src/app/root.tsx',
    'package.json',
    'vercel.json',
    'e2e/live.ts',
    'tests/render-page.tsx',
    'scripts/serve.ts',
    'src/features/new-one/index.ts',
    'something/else',
  ])('runs everything for %s', (file) => expect(of(file)).toBe('all'));
});

describe('the map of specs', () => {
  const features = readdirSync('src/features', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name);
  const specs = readdirSync('e2e').flatMap((name) => /^(.+)\.spec\.ts$/.exec(name)?.[1] ?? []);

  it('has every feature', () => {
    expect(Object.keys(BY_FEATURE).toSorted(byName)).toEqual(features.toSorted(byName));
  });

  it('names only specs that exist, and leaves none that no change would reach', () => {
    expect([...new Set([...ALWAYS, ...Object.values(BY_FEATURE).flat()])].toSorted(byName)).toEqual(
      specs.toSorted(byName),
    );
  });

  it('finds who imports a feature, through others too', () => {
    const real = importersOf('src/features');
    expect(real.portrait).toEqual(expect.arrayContaining(['field', 'stage']));
  });
});
