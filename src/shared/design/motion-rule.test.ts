import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

/**
 * What the browser changes without painting or laying the page out again. `translate`, `scale` and `rotate` are parts
 * of `transform`. `display`, `overlay` and `visibility` change once, at one moment, and only say when something is
 * there. See AGENTS.md.
 */
const ALLOWED = new Set([
  'transform',
  'translate',
  'scale',
  'rotate',
  'opacity',
  'clip-path',
  'display',
  'overlay',
  'visibility',
  'none',
]);

const sheets = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.css'))
  .map((name) => ({
    name,
    css: readFileSync(join('src', name), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''),
  }));

/** The properties of a `transition` value. A comma inside brackets belongs to a curve. */
const transitioned = (value: string) =>
  value.split(/,(?![^(]*\))/).map((part) => part.trim().split(/\s+/)[0] ?? '');

it('animates nothing but what is cheap, in every transition', () => {
  const broken = sheets.flatMap(({ name, css }) =>
    [...css.matchAll(/(?<![\w-])transition(?:-property)?\s*:\s*([^;}]+)/g)]
      .flatMap(([, value = '']) => transitioned(value))
      .filter((property) => !ALLOWED.has(property))
      .map((property) => `${name}: ${property}`),
  );
  expect(broken).toEqual([]);
});

it('animates nothing but what is cheap, in every set of keyframes', () => {
  const broken = sheets.flatMap(({ name, css }) =>
    [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].flatMap(
      ([, set, body = '']) =>
        [...body.matchAll(/(?<![\w-])([a-z-]+)\s*:/g)]
          .map(([, property = '']) => property)
          .filter((property) => !ALLOWED.has(property) && property !== 'animation-timing-function')
          .map((property) => `${name} @${set}: ${property}`),
    ),
  );
  expect(broken).toEqual([]);
});
