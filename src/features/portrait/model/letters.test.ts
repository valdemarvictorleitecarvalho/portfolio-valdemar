import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeCanvas, shownCanvas } from '../../../../tests/fake-canvas';
import { loadLetters, writeLetters } from './letters';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const grid = { columns: 4, rows: 2 };
const letters = [
  { x: 0, y: 0, letter: 'a' },
  { x: 1, y: 0, letter: 'b' },
  { x: 3, y: 1, letter: 'a' },
];

function write(paper?: string, box = shownCanvas(100, 40)) {
  vi.stubGlobal('devicePixelRatio', 3);
  const { contextFor } = fakeCanvas();
  writeLetters(box, grid, letters, { ink: '#111', paper, weight: 800 });
  return { box, context: contextFor(box) };
}

describe('writeLetters', () => {
  it('sizes the canvas to its box, with at most two pixels per pixel of the page', () => {
    const { box } = write();

    expect([box.width, box.height]).toEqual([200, 80]);
  });

  it('copies each letter from a single drawing of it to its cell', () => {
    const { context } = write();
    const stamps = context.named('drawImage').map(({ args }) => args);
    const [atlas, , , glyphWidth] = stamps[0] as [HTMLCanvasElement, number, number, number];

    expect(stamps.map((args) => [args[1], args[5], args[6]])).toEqual([
      [0, 0, 0],
      [glyphWidth, 50, 0],
      [0, 150, 40],
    ]);
    expect(atlas.width).toBe(glyphWidth * 2);
    expect(context.named('fillRect')).toEqual([]);
  });

  it('lays all the paper before the first letter', () => {
    const { context } = write('#fff');
    const order = context.calls.map(({ name }) => name);

    expect(order).toEqual(['fillRect', 'fillRect', 'fillRect', 'drawImage', 'drawImage', 'drawImage']);
    expect(context.calls[0]).toMatchObject({ fillStyle: '#fff', args: [-0.5, -0.5, 51, 41] });
  });

  it('draws nothing while the box has no size', () => {
    const { context } = write('#fff', shownCanvas(0, 0));

    expect(context.calls).toEqual([]);
  });
});

it('waits for the font of the portrait in every weight asked for', async () => {
  const load = vi.spyOn(document.fonts, 'load').mockResolvedValue([]);

  await loadLetters(300, 800);

  expect(load.mock.calls).toEqual([['300 16px "Martian Mono"'], ['800 16px "Martian Mono"']]);
});
