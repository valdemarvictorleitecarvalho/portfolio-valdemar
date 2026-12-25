import { afterEach, describe, expect, it, vi } from 'vitest';
import { sketchOf } from './sketch';

const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height }) as DOMRect;

describe('sketchOf', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('draws a stroke for each line of text and the outline of each control', () => {
    document.body.innerHTML = '<div><p>words</p> <button></button></div>';
    const root = document.querySelector('div') as HTMLElement;
    root.getBoundingClientRect = () => box(10, 10, 200, 100);
    (root.querySelector('button') as HTMLElement).getBoundingClientRect = () => box(10, 50, 40, 20);
    vi.spyOn(document, 'createRange').mockReturnValue({
      selectNodeContents: () => {},
      getClientRects: () => [box(20, 12, 60, 16), box(20, 40, 1, 16)],
    } as unknown as Range);

    expect(sketchOf(root)).toEqual({ text: 'M10 10h60', boxes: 'M0 40h40v20h-40z' });
  });
});
