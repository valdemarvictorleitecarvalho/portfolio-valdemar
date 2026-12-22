import { portrait } from '@/config/portrait';
import * as coarse from '../data/portrait.generated';
import { glyphLevel } from './glyph';
import { type Cell, decodeGrid, type PortraitGrid } from './grid';

const FONT = 'Martian Mono';
/** Width of a character divided by the font size, in the narrow cut we ship. */
const ADVANCE = 0.6;
/** Where the baseline sits inside a cell. */
const BASELINE = 0.78;
const MAX_PIXEL_RATIO = 2;
const PHONE = '(max-width: 639px)';

type Theme = 'light' | 'dark';

/** The characters drawn once, in one size and colour. Copying from it is much faster than writing text. */
type Atlas = {
  image: HTMLCanvasElement;
  glyphWidth: number;
  glyphHeight: number;
  width: number;
  height: number;
};

const newCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  return canvas;
};

const contextOf = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw on a canvas');
  return context;
};

function buildAtlas(size: number, { columns, rows }: PortraitGrid, ink: string): Atlas {
  const [width, height] = [size / columns, size / rows];
  // The margin keeps wide characters from being cut.
  const [glyphWidth, glyphHeight] = [Math.ceil(width) + 2, Math.ceil(height) + 2];
  const image = newCanvas(glyphWidth * portrait.charset.length, glyphHeight);
  const context = contextOf(image);
  context.font = `400 ${width / ADVANCE}px "${FONT}"`;
  context.fillStyle = ink;
  context.textAlign = 'center';
  [...portrait.charset].forEach((character, i) => {
    context.fillText(character, (i + 0.5) * glyphWidth, glyphHeight * BASELINE);
  });
  return { image, glyphWidth, glyphHeight, width, height };
}

function drawCells(
  context: CanvasRenderingContext2D,
  cells: Cell[],
  atlas: Atlas,
  theme: Theme,
  paper: string,
) {
  const { image, glyphWidth, glyphHeight, width, height } = atlas;
  // A solid silhouette first: whatever is behind the head stays behind it.
  context.fillStyle = paper;
  for (const { x, y } of cells) context.fillRect(x * width - 0.5, y * height - 0.5, width + 1, height + 1);
  for (const { x, y, tone } of cells) {
    const level = glyphLevel(tone, theme, portrait.charset.length);
    context.drawImage(
      image,
      level * glyphWidth,
      0,
      glyphWidth,
      glyphHeight,
      x * width,
      y * height,
      glyphWidth,
      glyphHeight,
    );
  }
}

/** Draws the face on a canvas. It holds everything that depends on size and theme, so a frame stays cheap. */
export type Face = {
  /** Call it when the canvas changes size or the page changes theme. */
  prepare: (theme: Theme) => void;
  /** Draws one frame. */
  draw: () => void;
};

/** Waits for the font, since a canvas would silently draw with another one. */
export async function createFace(canvas: HTMLCanvasElement): Promise<Face> {
  await document.fonts.load(`400 16px "${FONT}"`);
  const context = contextOf(canvas);
  const decoded = new Map<PortraitGrid, Cell[]>();
  const cellsOf = (grid: PortraitGrid) => {
    const cells = decoded.get(grid) ?? decodeGrid(grid);
    decoded.set(grid, cells);
    return cells;
  };
  let still = newCanvas(1, 1);

  return {
    prepare(theme) {
      const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, MAX_PIXEL_RATIO));
      canvas.width = size;
      canvas.height = size;
      const styles = getComputedStyle(canvas);
      const [ink, paper] = ['--ink', '--paper'].map((name) => styles.getPropertyValue(name).trim());
      const grid = matchMedia(PHONE).matches ? coarse.phone : coarse.desktop;
      still = newCanvas(size, size);
      drawCells(contextOf(still), cellsOf(grid), buildAtlas(size, grid, ink ?? ''), theme, paper ?? '');
    },
    draw() {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(still, 0, 0);
    },
  };
}
