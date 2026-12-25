import { loadFonts } from '@/shared/lib/fonts';
import { buildAtlas, contextOf, FONT, stamp } from './atlas';

const MAX_PIXEL_RATIO = 2;

/** A letter in a cell of a grid. */
export type Letter = { x: number; y: number; letter: string };

/** Waits for the font of the portrait, in the weights that will be used. A canvas would silently draw with another. */
export const loadLetters = (...weights: number[]) =>
  loadFonts(...weights.map((weight) => `${weight} 16px "${FONT}"`));

/** Writes letters that are words and not tones, in the size of the box of a canvas. */
export function writeLetters(
  canvas: HTMLCanvasElement,
  grid: { columns: number; rows: number },
  letters: readonly Letter[],
  { ink, paper, weight }: { ink: string; paper?: string; weight: number },
) {
  const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
  const [width = 0, height = 0] = [canvas.clientWidth, canvas.clientHeight].map((side) =>
    Math.round(side * ratio),
  );
  canvas.width = width;
  canvas.height = height;
  if (!width || !height || !letters.length) return;
  const charset = [...new Set(letters.map(({ letter }) => letter))].join('');
  const atlas = buildAtlas(width, grid, ink, height, { charset, weight });
  const context = contextOf(canvas);
  if (paper) {
    // All the paper first. It hides what is behind, and later it would cut the letters next to it.
    context.fillStyle = paper;
    for (const { x, y } of letters)
      context.fillRect(x * atlas.width - 0.5, y * atlas.height - 0.5, atlas.width + 1, atlas.height + 1);
  }
  for (const { x, y, letter } of letters)
    stamp(context, atlas, charset.indexOf(letter), x * atlas.width, y * atlas.height);
}
