import { portrait } from '@/config/portrait';
import type { PortraitGrid } from './grid';

/** The portrait is drawn with letters, so the canvas has to use this font by name. */
export const FONT = 'Martian Mono';
/** Width of a character divided by the font size, in the narrow cut we ship. */
export const ADVANCE = 0.6;
/** Where the baseline sits inside a cell. */
export const BASELINE = 0.78;

/** The characters drawn once, in one size and colour. Copying from it is much faster than writing text. */
export type Atlas = {
  image: HTMLCanvasElement;
  glyphWidth: number;
  glyphHeight: number;
  /** Size of a cell, which is smaller than a glyph: the margin keeps wide characters from being cut. */
  width: number;
  height: number;
};

/** A canvas that is never shown, only copied from. */
export function newCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  return canvas;
}

/** Fails loudly, so the callers do not have to handle a missing context. */
export function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw on a canvas');
  return context;
}

type Letters = { charset?: string; weight?: number };

/** Draws the character set for a grid that fills some pixels. Without a height they are a square. */
export function buildAtlas(
  across: number,
  { columns, rows }: Pick<PortraitGrid, 'columns' | 'rows'>,
  ink: string,
  down = across,
  { charset = portrait.charset, weight = 400 }: Letters = {},
): Atlas {
  const [width, height] = [across / columns, down / rows];
  const [glyphWidth, glyphHeight] = [Math.ceil(width) + 2, Math.ceil(height) + 2];
  const image = newCanvas(glyphWidth * charset.length, glyphHeight);
  const context = contextOf(image);
  context.font = `${weight} ${width / ADVANCE}px "${FONT}"`;
  context.fillStyle = ink;
  context.textAlign = 'center';
  [...charset].forEach((character, i) => {
    context.fillText(character, (i + 0.5) * glyphWidth, glyphHeight * BASELINE);
  });
  return { image, glyphWidth, glyphHeight, width, height };
}

/** Copies one character to a position given in pixels. */
export function stamp(context: CanvasRenderingContext2D, atlas: Atlas, level: number, x: number, y: number) {
  const { image, glyphWidth: w, glyphHeight: h } = atlas;
  context.drawImage(image, level * w, 0, w, h, x, y, w, h);
}
