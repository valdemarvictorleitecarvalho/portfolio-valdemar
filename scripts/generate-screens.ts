/**
 * Turns screenshots into everything a project screen needs: the real screen in several sizes, and the line drawing
 * it comes from.
 *
 * Each screen comes as two pictures, made by `captureScreen` of `capture-screen.ts`: `<project>-<screen>.png` and the
 * same screen without its text, `<project>-<screen>.blank.png`. Take wide screenshots at twice their size
 * (2560 pixels) and phone ones at three times (1170 pixels), so they stay sharp under the magnifier.
 *
 * Usage: `pnpm screens:build <folder> [project] [screen]`
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { blankOf } from './capture-screen.ts';
import { chosen } from './chosen.ts';

const DATA = 'src/features/projects/data';

/**
 * `density` is how many pixels of the screenshot make one pixel of the app. `cover` has the widths that only the cover
 * of the page is offered: upright screens are two by two on a phone, and there the next one up is much too large.
 */
const FORMATS = {
  wide: { density: 2, screens: [480, 1280, 2560], drawing: 1600, sketch: 480, cover: [] },
  phone: { density: 3, screens: [240, 585, 1170], drawing: 700, sketch: 240, cover: [390] },
};

/** Colour difference where a mark starts to show, and the range until it is fully opaque. */
const OUTLINE = { from: 7, range: 30 };
const TEXT = { from: 10, range: 80 };
/** Below 1 it darkens faint lines. */
const GAMMA = 0.8;

type Ink = { ink: Buffer; width: number; height: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Draws a screen as ink, one byte of opacity per pixel, in two layers that never share anything. What is only in the
 * screen is text, and stays solid. What is also in the blank is a shape, and becomes its outline. A letter is not in
 * the blank, so it cannot get an outline too, whatever its size, its weight or how close it is to the next one.
 */
async function inkOf(screen: Buffer | string, blank: Buffer | string): Promise<Ink> {
  const read = (image: Buffer | string) =>
    sharp(image).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const [{ data: full, info }, { data: shapes, info: other }] = await Promise.all([
    read(screen),
    read(blank),
  ]);
  const { width, height, channels } = info;
  if (other.width !== width || other.height !== height)
    throw new Error('The two pictures of a screen must have the same size');
  const ink = Buffer.alloc(width * height);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * channels;
      let outline = 0;
      let text = 0;
      for (let channel = i; channel < i + 3; channel++) {
        const across = (shapes[channel + channels] ?? 0) - (shapes[channel - channels] ?? 0);
        const down = (shapes[channel + width * channels] ?? 0) - (shapes[channel - width * channels] ?? 0);
        outline = Math.max(outline, Math.hypot(across, down));
        text = Math.max(text, Math.abs((full[channel] ?? 0) - (shapes[channel] ?? 0)));
      }
      const amount = Math.max(
        clamp((outline - OUTLINE.from) / OUTLINE.range),
        clamp((text - TEXT.from) / TEXT.range),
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
  screen: Buffer | string,
  blank: Buffer | string,
  options: { density: number; drawing: number; sketch: number },
) {
  const lines = await inkOf(screen, blank);
  return {
    drawing: await toImage(lines, options.drawing),
    sketch: await toImage(thicken(lines, options.density), options.sketch),
  };
}

if (import.meta.main) {
  const folder = process.argv[2];
  if (!folder)
    throw new Error('Which folder has the screenshots? pnpm screens:build <folder> [project] [screen]');
  const [only, onlyScreen] = process.argv.slice(3);
  const projects = readdirSync(DATA).filter((name) => existsSync(join(DATA, name, 'project.ts')));
  for (const project of chosen(projects, only, 'project')) {
    const read = async (file: string) => {
      const path = join(process.cwd(), DATA, project, file);
      return existsSync(path) ? (await import(path)).default : {};
    };
    const { screens = [] } = await read('project.ts');
    const { gallery = [] } = await read('page.ts');
    const all = ([...screens, ...gallery] as { name: string }[]).map(({ name }) => name);
    for (const name of chosen(all, onlyScreen, `screen of ${project}`)) {
      const source = join(folder, `${project}-${name}.png`);
      const blank = blankOf(source);
      if (!existsSync(blank))
        throw new Error(
          `${blank} is missing. Take both pictures with captureScreen, from scripts/capture-screen.ts.`,
        );
      const { width = 0, height = 0 } = await sharp(source).metadata();
      const format = width > height ? FORMATS.wide : FORMATS.phone;
      const save = (suffix: string, data: Buffer) => {
        writeFileSync(join(DATA, project, `${name}.${suffix}`), data);
        return Math.round(data.length / 1024);
      };
      const sizes: number[] = [];
      const widths = [
        ...format.screens.map((size) => [size, `${size}.avif`] as const),
        ...format.cover.map((size) => [size, `cover.${size}.avif`] as const),
      ];
      for (const [size, suffix] of widths) {
        const screen = sharp(source).resize({ width: size, withoutEnlargement: true });
        // Without 4:4:4 coloured text gets a blurred edge.
        sizes.push(save(suffix, await screen.avif({ quality: 62, chromaSubsampling: '4:4:4' }).toBuffer()));
      }
      const { drawing, sketch } = await drawScreen(source, blank, format);
      sizes.push(save('drawing.webp', drawing), save('sketch.webp', sketch));
      console.log(`${project}/${name}: ${sizes.join(', ')} KB`);
    }
  }
}
