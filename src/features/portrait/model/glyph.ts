/** The brightest skin still gets some ink, otherwise the lit side of the face would disappear on paper. */
const BRIGHTEST = 0.9;
/** In the dark theme the hair gets this much light, which keeps the shape of the head. */
const DARK_FLOOR = 0.1;

/** How much of a cell is covered, from 0 to 1. Paper takes dark ink, and a dark page takes light ink. */
export function density(tone: number, theme: 'light' | 'dark'): number {
  const light = tone * BRIGHTEST;
  return theme === 'dark' ? DARK_FLOOR + (1 - DARK_FLOOR) * light ** 1.15 : (1 - light) ** 1.05;
}

/** Position in the character set of the character that covers a cell as much as its tone asks. */
export const glyphLevel = (tone: number, theme: 'light' | 'dark', characters: number) =>
  Math.round(density(tone, theme) * (characters - 1));
