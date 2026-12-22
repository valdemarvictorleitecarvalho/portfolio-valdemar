/**
 * Turns every project screen into the line drawing shown before it is "built".
 *
 * Run `pnpm drawings:build` after adding or replacing a `screen.webp` or `detail.webp`.
 */
import { globSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

/** Removes text and hairlines, so what remains are the areas of the layout. */
const MEDIAN_SIZE = 11;
/** Colour difference where a line starts to show, and the range until it is fully opaque. */
const EDGE = { from: 7, range: 30 };
const STROKE = { from: 10, range: 70 };
/** Below 1 it darkens faint lines, which would vanish when the sheet is small. */
const GAMMA = 0.75;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Draws a screen with transparent paper and black ink. The page uses it as a mask, so the theme picks the colour.
 * Areas become outlines, while text and other thin strokes stay solid to remain readable.
 */
export async function drawScreen(image: Buffer | string): Promise<Buffer> {
  const source = sharp(image).removeAlpha().toColourspace('srgb');
  const { data: original, info } = await source.clone().raw().toBuffer({ resolveWithObject: true });
  const areas = await source.clone().median(MEDIAN_SIZE).raw().toBuffer();
  const { width, height, channels } = info;
  const at = (pixels: Buffer, x: number, y: number, channel: number) =>
    pixels[(y * width + x) * channels + channel] ?? 0;

  const drawing = Buffer.alloc(width * height * 4);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let edge = 0;
      let stroke = 0;
      for (let channel = 0; channel < 3; channel++) {
        const across = at(areas, x + 1, y, channel) - at(areas, x - 1, y, channel);
        const down = at(areas, x, y + 1, channel) - at(areas, x, y - 1, channel);
        edge = Math.max(edge, Math.hypot(across, down));
        stroke = Math.max(stroke, Math.abs(at(original, x, y, channel) - at(areas, x, y, channel)));
      }
      const ink = Math.max(
        clamp((edge - EDGE.from) / EDGE.range),
        clamp((stroke - STROKE.from) / STROKE.range),
      );
      drawing[(y * width + x) * 4 + 3] = Math.round(ink ** GAMMA * 255);
    }
  }
  return sharp(drawing, { raw: { width, height, channels: 4 } })
    .webp({ quality: 70, alphaQuality: 80 })
    .toBuffer();
}

if (import.meta.main) {
  for (const path of globSync('src/features/projects/data/*/{screen,detail}.webp')) {
    const drawing = await drawScreen(path);
    writeFileSync(path.replace('.webp', '.drawing.webp'), drawing);
    console.log(`${path}: drawing of ${Math.round(drawing.length / 1024)} KB`);
  }
}
