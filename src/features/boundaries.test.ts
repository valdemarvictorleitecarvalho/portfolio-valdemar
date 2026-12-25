import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { expect, it } from 'vitest';

const source = resolve('src');
// This file is left out: its examples are written as the imports that it looks for.
const sources = readdirSync(source, { recursive: true, encoding: 'utf8' }).filter(
  (name) => /\.(ts|tsx)$/.test(name) && !name.endsWith('boundaries.test.ts'),
);

/** The part of the code that a path is in: one feature, or the folder below `src`. */
const homeOf = (path: string) => {
  const [first = '', second = ''] = path.split(sep);
  return first === 'features' ? `${first}/${second}` : first;
};

/**
 * Relative imports that walk out of where they are. Features keep to themselves, and shared code and configuration
 * know no feature and no page. The linter only sees what is written with `@/`.
 */
function escapes(file: string, code: string): string[] {
  const home = homeOf(file);
  return [...code.matchAll(/(?:from|import\(|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g)]
    .map(([, path = '']) => path)
    .filter((path) => {
      const target = homeOf(relative(source, resolve(source, dirname(file), path)));
      if (target === home) return false;
      if (home.startsWith('features/')) return true;
      return (home === 'shared' || home === 'config') && /^(features|app)/.test(target);
    })
    .map((path) => `${file} imports ${path}`);
}

it('sees an import that walks out, with or without a name for what it takes', () => {
  expect(escapes('features/a/x.ts', "import '../b/y.css';")).toHaveLength(1);
  expect(escapes('features/a/x.ts', "import { y } from '../b';")).toHaveLength(1);
  expect(escapes('shared/lib/x.ts', "const y = await import('../../features/a');")).toHaveLength(1);
  expect(escapes('features/a/model/x.ts', "import { y } from '../data/y';")).toEqual([]);
});

it('keeps every relative import inside its own place', () => {
  const outside = sources.flatMap((file) => escapes(file, readFileSync(join(source, file), 'utf8')));
  // Tests may use the shared helpers of `tests/`.
  expect(outside.filter((line) => !/\.test\.tsx? imports .*tests\//.test(line))).toEqual([]);
});
