/**
 * Waits for the fonts that a canvas is going to write with, since it would silently draw with another one. It never
 * rejects: a font that does not arrive leaves the drawing with the next one of the system, and the page goes on.
 */
export const loadFonts = (...fonts: string[]): Promise<void> =>
  Promise.allSettled(fonts.map((font) => document.fonts.load(font))).then(() => {});
