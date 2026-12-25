import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { expect, it } from 'vitest';

const features = resolve('src/features');
const sources = readdirSync(features, { recursive: true, encoding: 'utf8' }).filter((name) =>
  /\.(ts|tsx)$/.test(name),
);

// The linter sees imports written with `@/`. A relative path could still walk into another feature.
it('keeps every relative import inside its own feature', () => {
  const outside = sources.flatMap((file) => {
    const [feature] = file.split(sep);
    const from = join(features, file);
    const code = readFileSync(from, 'utf8');
    return [...code.matchAll(/(?:from|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)]
      .map(([, path = '']) => path)
      .filter((path) => {
        const target = relative(features, resolve(dirname(from), path)).split(sep)[0];
        return file.includes(sep) && target !== feature;
      })
      .map((path) => `${file} imports ${path}`);
  });
  // Tests may use the shared helpers of `tests/`.
  expect(outside.filter((line) => !/\.test\.tsx? imports .*tests\//.test(line))).toEqual([]);
});
