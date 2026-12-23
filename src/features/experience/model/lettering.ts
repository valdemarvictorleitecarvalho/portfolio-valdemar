/** Letters that fit in one line as long as the whole scale, on the widest page. */
const LINE = 204;

const SPACE = '\u00a0';

/** Enough words to fill a stretch of time. What does not fit is cut by the page. */
export type Lettering = {
  words: string;
  /** The same letters out of order, seen for an instant where the red line passes. */
  stirred: string;
};

/**
 * Fills a stretch with its own name. `length` is its part of the scale, from 0 to 1. What has not happened yet has a
 * space after each letter, so it is there but not finished.
 */
export function lettering(name: string, length: number, lines: number, ahead: boolean): Lettering {
  const letters = [...name.replaceAll(' ', SPACE), SPACE];
  const unit = ahead ? letters.flatMap((letter) => [letter, SPACE]) : letters;
  const total = Math.ceil(LINE * length + 1) * lines;
  const at = (place: number) => unit[place % unit.length] ?? SPACE;
  return {
    words: Array.from({ length: total }, (_, i) => at(i)).join(''),
    stirred: Array.from({ length: total }, (_, i) => at(i * 7 + (i % 5))).join(''),
  };
}
