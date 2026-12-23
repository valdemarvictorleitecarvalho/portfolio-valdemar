import { type Atlas, contextOf, newCanvas } from './atlas';

/** Places of a character between two pixels. A quarter of a pixel is less than anyone can see. */
const STEPS = 4;

/** Characters that all move at the same time. */
export type Dust = {
  /** Starts a frame. */
  clear: () => void;
  put: (level: number, x: number, y: number) => void;
  /** Shows the frame over what is already on a canvas. */
  drawOn: (context: CanvasRenderingContext2D) => void;
};

/**
 * The pixels of a character that have ink, and where they are inside it. Most of a character is empty, and going
 * through the empty part would take most of the time.
 */
export type Glyph = { columns: Uint16Array; rows: Uint16Array; ink: Uint32Array };

/** Keeps only the ink of an image that has one number per pixel. */
export function glyphOf(pixels: Uint32Array, width: number): Glyph {
  const places = [...pixels.keys()].filter((i) => pixels[i] !== 0);
  return {
    columns: Uint16Array.from(places, (i) => i % width),
    rows: Uint16Array.from(places, (i) => Math.floor(i / width)),
    ink: Uint32Array.from(places, (i) => pixels[i] ?? 0),
  };
}

/**
 * Copies a character to a square image. The strength of the ink is in the highest byte of each number and the colour,
 * always the same, in the others. So where two characters meet, the larger number is the stronger ink.
 */
export function putGlyph(image: Uint32Array, size: number, glyph: Glyph, left: number, top: number) {
  const { columns, rows, ink } = glyph;
  for (let i = 0; i < ink.length; i++) {
    const x = left + (columns[i] ?? 0);
    // Without this it would come back on the other side. Above and below, the image has no such place.
    if (x < 0 || x >= size) continue;
    const at = (top + (rows[i] ?? 0)) * size + x;
    const pixel = ink[i] ?? 0;
    if (pixel > (image[at] ?? pixel)) image[at] = pixel;
  }
}

/**
 * Prepares the characters to be written as pixels. While the face assembles or flies away thousands of them move in
 * every frame, and asking the canvas for each one took most of the time of a phone. Here the canvas gets one image.
 *
 * Returns nothing when the browser does not let a page read its own canvas, which some do for privacy.
 */
export function createDust(size: number, atlas: Atlas): Dust | null {
  const [width, height] = [atlas.glyphWidth + 1, atlas.glyphHeight + 1];
  const levels = atlas.image.width / atlas.glyphWidth;
  const sheet = newCanvas(width * levels, height * STEPS * STEPS);
  const context = sheet.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  for (let step = 0; step < STEPS * STEPS; step++) {
    const [x, y] = [(step % STEPS) / STEPS, step * height + Math.floor(step / STEPS) / STEPS];
    for (let level = 0; level < levels; level++) {
      const { image, glyphWidth: w, glyphHeight: h } = atlas;
      context.drawImage(image, level * w, 0, w, h, level * width + x, y, w, h);
    }
  }
  // Asking for the pixels stops the browser until everything is drawn, so it happens once.
  const all = new Uint32Array(context.getImageData(0, 0, sheet.width, sheet.height).data.buffer);
  const glyphs = Array.from({ length: levels * STEPS * STEPS }, (_, i) => {
    const start = Math.floor(i / levels) * height * sheet.width + (i % levels) * width;
    const glyph = new Uint32Array(width * height);
    for (let row = 0; row < height; row++) {
      const from = start + row * sheet.width;
      glyph.set(all.subarray(from, from + width), row * width);
    }
    return glyphOf(glyph, width);
  });
  // The first character is a space. If it has ink, what was read is not what was drawn.
  if (glyphs[0]?.ink.length) return null;

  const page = newCanvas(size, size);
  const target = contextOf(page);
  const image = target.createImageData(size, size);
  const pixels = new Uint32Array(image.data.buffer);
  return {
    clear: () => pixels.fill(0),
    put(level, x, y) {
      if (level === 0) return;
      const [across, down] = [Math.round(x * STEPS), Math.round(y * STEPS)];
      const [left, top] = [Math.floor(across / STEPS), Math.floor(down / STEPS)];
      const step = (down - top * STEPS) * STEPS + across - left * STEPS;
      const glyph = glyphs[step * levels + level];
      if (glyph) putGlyph(pixels, size, glyph, left, top);
    },
    drawOn(context) {
      target.putImageData(image, 0, 0);
      context.drawImage(page, 0, 0);
    },
  };
}
