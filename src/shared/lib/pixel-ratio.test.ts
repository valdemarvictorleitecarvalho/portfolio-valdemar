import { afterEach, expect, it, vi } from 'vitest';
import { watchPixelRatio } from './pixel-ratio';

afterEach(() => vi.unstubAllGlobals());

it('tells when the pixel ratio changes, again and again, until it is stopped', () => {
  const queries: { media: string; change: () => void; gone: boolean }[] = [];
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('matchMedia', (media: string) => {
    const query = { media, change: () => {}, gone: false };
    queries.push(query);
    return {
      addEventListener: (_: string, listener: () => void) => {
        query.change = listener;
      },
      removeEventListener: () => {
        query.gone = true;
      },
    };
  });
  const changed = vi.fn();

  const stop = watchPixelRatio(changed);
  vi.stubGlobal('devicePixelRatio', 2);
  queries[0]?.change();

  expect(changed).toHaveBeenCalledTimes(1);
  expect(queries.map(({ media }) => media)).toEqual(['(resolution: 1dppx)', '(resolution: 2dppx)']);

  stop();
  expect(queries[1]?.gone).toBe(true);
});
