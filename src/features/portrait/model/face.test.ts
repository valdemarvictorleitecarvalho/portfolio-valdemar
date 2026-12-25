import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { portrait } from '@/config/portrait';
import { type FakeContext, fakeCanvas, shownCanvas } from '../../../../tests/fake-canvas';
import * as coarse from '../data/portrait.generated';
import { createFace, type FaceMoment } from './face';
import { glyphLevel } from './glyph';
import { decodeGrid } from './grid';

const SIZE = 640;
const cells = decodeGrid(coarse.desktop);

beforeEach(() => {
  vi.stubGlobal('devicePixelRatio', 1);
  vi.spyOn(document.fonts, 'load').mockResolvedValue([]);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function setUp(theme: 'light' | 'dark' = 'light') {
  // Without reading the canvas, characters that move are copied one by one, and so can be counted.
  const { contextFor } = fakeCanvas({ unreadable: true });
  const canvas = shownCanvas(SIZE);
  canvas.style.setProperty('--ink', '#101010');
  canvas.style.setProperty('--paper', '#fefefe');
  const face = await createFace(canvas);
  face.prepare(theme);
  const context = contextFor(canvas);
  /** What one frame asks of the canvas. */
  const frame = (changes: Partial<FaceMoment> = {}) => {
    context.calls.length = 0;
    face.draw({ now: 0, assembly: 1, scatter: 0, still: true, lens: null, ...changes });
    return context.calls;
  };
  /** The picture that the finished face is copied from. */
  const shownPage = () => {
    const [page] = context.named('drawImage').at(-1)?.args ?? [];
    return contextFor(page as HTMLCanvasElement);
  };
  return { canvas, face, context, contextFor, frame, shownPage };
}

/** Level of the character of each stamp, read from where it was copied in the set. */
const levelsOf = (context: FakeContext) =>
  context
    .named('drawImage')
    .filter(({ args }) => args.length === 9)
    .map(({ args }) => Number(args[1]) / Number(args[3]));

const stamps = (context: FakeContext) => context.named('drawImage').filter(({ args }) => args.length === 9);

describe('the finished face', () => {
  it.each(['light', 'dark'] as const)(
    'writes each cell with the character of its tone, %s',
    async (theme) => {
      const { face, shownPage } = await setUp(theme);

      face.drawStill();

      expect(levelsOf(shownPage())).toEqual(
        cells.map(({ tone }) => glyphLevel(tone, theme, portrait.charset.length)),
      );
    },
  );

  it('is not drawn again while nothing changes', async () => {
    const { frame } = await setUp();

    expect(frame()).not.toEqual([]);
    expect(frame({ now: 5000 })).toEqual([]);
  });

  it('changes a few characters now and then, unless the visitor asked for stillness', async () => {
    const { frame, context } = await setUp();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    frame({ still: false, now: 1000 });

    frame({ still: false, now: 2000 });

    expect(stamps(context).length).toBeGreaterThanOrEqual(9);
  });

  it('knows the person from the empty space around', async () => {
    const { face } = await setUp();
    const { columns, rows } = coarse.desktop;
    const pointOf = ({ x, y }: { x: number; y: number }) => ({
      x: ((x + 0.5) / columns) * SIZE,
      y: ((y + 0.5) / rows) * SIZE,
    });
    const [first] = cells;
    if (!first) throw new Error('empty portrait');

    expect(face.covers(pointOf(first))).toBe(true);
    expect(face.covers(pointOf({ x: 0, y: 0 }))).toBe(false);
    expect(face.covers({ x: -20, y: SIZE / 2 })).toBe(false);
    expect(face.covers({ x: SIZE + 20, y: SIZE / 2 })).toBe(false);
  });

  it('takes the grid made for a phone on a narrow screen', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { face, shownPage } = await setUp();

    face.drawStill();

    expect(stamps(shownPage())).toHaveLength(decodeGrid(coarse.phone).length);
  });
});

describe('a face in movement', () => {
  it('shows no character when the assembly starts', async () => {
    const { frame, context } = await setUp();

    frame({ assembly: 0 });

    expect(stamps(context)).toEqual([]);
  });

  it('lets the characters fall into place from above while it assembles', async () => {
    const { frame, context, face, shownPage } = await setUp();
    face.drawStill();
    const places = stamps(shownPage()).map(({ args }) => Number(args[6]));
    const lowest = Math.max(...places);

    frame({ assembly: 0.1 });
    const moving = stamps(context).map(({ args }) => Number(args[6]));

    expect(moving.length).toBeGreaterThan(0);
    expect(moving.length).toBeLessThan(cells.length);
    expect(moving.some((y) => !places.includes(y))).toBe(true);
    expect(Math.max(...moving)).toBeLessThanOrEqual(lowest);
  });

  it('has fewer characters as they fly away, and none at the end', async () => {
    const { frame, context } = await setUp();
    const left = (scatter: number) => {
      frame({ scatter });
      return stamps(context).length;
    };

    const early = left(0.2);
    const late = left(0.8);

    expect(early).toBeGreaterThan(late);
    expect(late).toBeGreaterThan(0);
    expect(left(2)).toBe(0);
  });
});

describe('writing the face again', () => {
  it('alternates between characters and commit messages', async () => {
    const { face } = await setUp();

    expect(face.retype()).toBe('commits');
    expect(face.retype({ x: 1, y: 1 })).toBe('characters');
  });

  it('spreads from the point pressed, and ends written with commit messages', async () => {
    const { face, frame, context, shownPage } = await setUp();
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    face.retype({ x: 100, y: 200 });

    frame({ now: 1450 });
    expect(context.named('arc')[0]?.args.slice(0, 3)).toEqual([100, 200, 0.5 * SIZE * 1.25]);

    frame({ now: 10_000 });
    frame({ now: 10_100 });
    expect(context.named('arc')).toEqual([]);
    expect(shownPage().named('fillText')).toHaveLength(cells.length);
  });
});

describe('the lens', () => {
  const lens = { x: 300, y: 200, radius: 40 };

  it('shows the fine face through a circle, once it has been drawn', async () => {
    const { frame, context } = await setUp();

    expect(frame({ lens }).some(({ name }) => name === 'clip')).toBe(false);
    await vi.waitFor(() => expect(frame({ lens }).some(({ name }) => name === 'clip')).toBe(true), {
      timeout: 15_000,
    });

    expect(context.named('arc')[0]?.args.slice(0, 3)).toEqual([300, 200, 40]);
  });

  it('drops a fine face that was being drawn when the face is disposed of', async () => {
    const { face, frame } = await setUp();
    frame({ lens });
    face.dispose();

    await new Promise((resolve) => setTimeout(resolve, 500));

    expect(frame({ lens, now: 1 }).some(({ name }) => name === 'clip')).toBe(false);
  });
});

it('keeps the canvas as it is while it has no size', async () => {
  fakeCanvas();
  const canvas = shownCanvas(0);
  const face = await createFace(canvas);

  face.prepare('light');

  expect(canvas.width).toBe(300);
});
