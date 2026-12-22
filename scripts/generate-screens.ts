/**
 * Turns screenshots into everything a project screen needs: the real screen in three sizes, and the line drawing
 * it comes from.
 *
 * Run `pnpm screens:build <folder> [project]` with files called `<project>-<screen>.png`. Take wide screenshots at twice their
 * size (2560 pixels) and phone ones at three times (1170 pixels), so they stay sharp under the magnifier.
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const DATA = 'src/features/projects/data';

/**
 * `density` is how many pixels of the screenshot make one pixel of the app, and `letter` is a size no letter stroke
 * reaches. Phone apps have much larger numbers.
 */
const FORMATS = {
  wide: { density: 2, letter: 41, screens: [480, 1280, 2560], drawing: 1600, sketch: 480 },
  phone: { density: 3, letter: 99, screens: [240, 585, 1170], drawing: 700, sketch: 240 },
};

/** Colour difference where a line starts to show, and the range until it is fully opaque. */
const EDGE = { from: 7, range: 30 };
const STROKE = { from: 14, range: 80 };
/** Below 1 it darkens faint lines. */
const GAMMA = 0.8;

type Ink = { ink: Buffer; width: number; height: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Draws a screen as ink, one byte of opacity per pixel. Areas become outlines, and text stays solid.
 *
 * The areas come from a median wider than the thickest letter. With a narrow one, a bold letter would survive in the
 * areas too, and be drawn twice: once solid and once as an outline.
 */
async function inkOf(image: Buffer | string, letter: number): Promise<Ink> {
  const source = sharp(image).removeAlpha().toColourspace('srgb');
  const { data: original, info } = await source.clone().raw().toBuffer({ resolveWithObject: true });
  const areas = await source.clone().median(letter).raw().toBuffer();
  const { width, height, channels } = info;
  const ink = Buffer.alloc(width * height);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * channels;
      let edge = 0;
      let stroke = 0;
      for (let channel = i; channel < i + 3; channel++) {
        const across = (areas[channel + channels] ?? 0) - (areas[channel - channels] ?? 0);
        const down = (areas[channel + width * channels] ?? 0) - (areas[channel - width * channels] ?? 0);
        edge = Math.max(edge, Math.hypot(across, down));
        stroke = Math.max(stroke, Math.abs((original[channel] ?? 0) - (areas[channel] ?? 0)));
      }
      const amount = Math.max(
        clamp((edge - EDGE.from) / EDGE.range),
        clamp((stroke - STROKE.from) / STROKE.range),
      );
      ink[y * width + x] = Math.round(amount ** GAMMA * 255);
    }
  }
  return { ink, width, height };
}

/** Grows every line, so a small copy of the drawing does not lose the thin ones. */
function thicken({ ink, width, height }: Ink, radius: number): Ink {
  const grow = (from: Buffer, step: number) => {
    const to = Buffer.from(from);
    for (let i = 0; i < from.length; i++) {
      for (let offset = -radius; offset <= radius; offset++) {
        to[i] = Math.max(to[i] ?? 0, from[i + offset * step] ?? 0);
      }
    }
    return to;
  };
  return { ink: grow(grow(ink, 1), width), width, height };
}

/** Transparent paper with black ink. The page uses it as a mask, so the theme picks the colour. */
async function toImage({ ink, width, height }: Ink, targetWidth: number): Promise<Buffer> {
  const alpha = await sharp(ink, { raw: { width, height, channels: 1 } })
    .resize({ width: targetWidth })
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = alpha.info;
  return sharp({ create: { width: w, height: h, channels: 3, background: '#000' } })
    .joinChannel(alpha.data, { raw: { width: w, height: h, channels: 1 } })
    .webp({ quality: 1, alphaQuality: 85, effort: 6 })
    .toBuffer();
}

/** The drawing of a screen for the moment it is built, and a smaller, bolder one for the orbit. */
export async function drawScreen(
  image: Buffer | string,
  options: { density: number; letter: number; drawing: number; sketch: number },
) {
  const lines = await inkOf(image, options.letter);
  return {
    drawing: await toImage(lines, options.drawing),
    sketch: await toImage(thicken(lines, options.density), options.sketch),
  };
}

if (import.meta.main) {
  const folder = process.argv[2];
  if (!folder)
    throw new Error('Which folder has the screenshots? pnpm screens:build <folder> [project] [screen]');
  for (const project of readdirSync(DATA).filter((name) => existsSync(join(DATA, name, 'project.ts')))) {
    if (process.argv[3] && process.argv[3] !== project) continue;
    const read = async (file: string) => {
      const path = join(process.cwd(), DATA, project, file);
      return existsSync(path) ? (await import(path)).default : {};
    };
    const { screens = [] } = await read('project.ts');
    const { gallery = [] } = await read('page.ts');
    for (const { name } of [...screens, ...gallery] as { name: string }[]) {
      if (process.argv[4] && process.argv[4] !== name) continue;
      const source = join(folder, `${project}-${name}.png`);
      const { width = 0, height = 0 } = await sharp(source).metadata();
      const format = width > height ? FORMATS.wide : FORMATS.phone;
      const save = (suffix: string, data: Buffer) => {
        writeFileSync(join(DATA, project, `${name}.${suffix}`), data);
        return Math.round(data.length / 1024);
      };
      const sizes: number[] = [];
      for (const size of format.screens) {
        const screen = sharp(source).resize({ width: size, withoutEnlargement: true });
        // Without 4:4:4 coloured text gets a blurred edge.
        sizes.push(
          save(`${size}.avif`, await screen.avif({ quality: 62, chromaSubsampling: '4:4:4' }).toBuffer()),
        );
      }
      const { drawing, sketch } = await drawScreen(source, format);
      sizes.push(save('drawing.webp', drawing), save('sketch.webp', sketch));
      console.log(`${project}/${name}: ${sizes.join(', ')} KB`);
    }
  }
}
