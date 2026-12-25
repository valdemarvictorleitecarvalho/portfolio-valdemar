import { vi } from 'vitest';

/** One drawing order given to a canvas, with the settings that were in force. */
export type Call = {
  name: string;
  args: unknown[];
  fillStyle: unknown;
  font: unknown;
  globalAlpha: number;
};

export type FakeContext = CanvasRenderingContext2D & {
  calls: Call[];
  /** The orders of one kind, in the order they were given. */
  named: (name: string) => Call[];
};

type Options = {
  /** Strength of the ink that reading a canvas finds at a pixel. */
  inkAt?: (x: number, y: number) => number;
  /** A browser that does not let a page read its own canvas. */
  unreadable?: boolean;
};

const ORDERS = [
  'arc',
  'beginPath',
  'clearRect',
  'clip',
  'drawImage',
  'fillRect',
  'fillText',
  'putImageData',
  'restore',
  'save',
];

function fakeContext({ inkAt = () => 0 }: Options): FakeContext {
  const calls: Call[] = [];
  const context = {
    calls,
    named: (name: string) => calls.filter((call) => call.name === name),
    fillStyle: '',
    font: '',
    textAlign: 'start',
    globalAlpha: 1,
    createImageData: (width: number, height: number) => ({
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
    }),
    getImageData: (_x: number, _y: number, width: number, height: number) => {
      const pixels = Uint32Array.from({ length: width * height }, (_, i) =>
        inkAt(i % width, Math.floor(i / width)),
      );
      return { width, height, data: new Uint8ClampedArray(pixels.buffer) };
    },
  } as unknown as Record<string, unknown>;
  for (const name of ORDERS) {
    context[name] = (...args: unknown[]) => {
      const { fillStyle, font, globalAlpha } = context as unknown as Call;
      calls.push({ name, args, fillStyle, font, globalAlpha });
    };
  }
  return context as unknown as FakeContext;
}

/** jsdom cannot draw, so every canvas gets a context that only remembers what it was asked. */
export function fakeCanvas(options: Options = {}) {
  const contexts = new Map<HTMLCanvasElement, FakeContext>();
  const contextFor = (canvas: HTMLCanvasElement) => {
    const context = contexts.get(canvas) ?? fakeContext(options);
    contexts.set(canvas, context);
    return context;
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
    _type: string,
    settings?: unknown,
  ) {
    const reads = (settings as CanvasRenderingContext2DSettings | undefined)?.willReadFrequently;
    return reads && options.unreadable ? null : contextFor(this);
  } as never);
  return { contextFor };
}

/** A canvas that the page shows at a size, since jsdom lays nothing out. */
export function shownCanvas(width: number, height = width) {
  const canvas = document.createElement('canvas');
  Object.defineProperties(canvas, { clientWidth: { value: width }, clientHeight: { value: height } });
  return canvas;
}
