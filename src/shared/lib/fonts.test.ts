import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { loadFonts } from './fonts';

afterEach(() => vi.restoreAllMocks());

it('asks for every font, and goes on when one of them does not arrive', async () => {
  const load = vi.fn((font: string) =>
    font.includes('Mono') ? Promise.reject(new Error('offline')) : Promise.resolve([]),
  );
  vi.spyOn(document.fonts, 'load').mockImplementation(load);

  await expect(loadFonts('400 16px "Mono"', '700 16px "Name"')).resolves.toBeUndefined();
  expect(load).toHaveBeenCalledTimes(2);
});

// A font asked for by hand rejects when it does not arrive, and whoever waits for it would never draw.
it('is the only place that asks for a font', () => {
  const source = resolve('src');
  const asking = readdirSync(source, { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name))
    .filter((name) => readFileSync(join(source, name), 'utf8').includes('document.fonts.load'));

  expect(asking).toEqual(['shared/lib/fonts.ts']);
});
