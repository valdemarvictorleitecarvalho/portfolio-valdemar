/**
 * Turns the photo of `src/config/portrait.ts` into the character grids of the portrait.
 *
 * Run `pnpm portrait:build` after changing the photo. The browser never decodes the photo: it only receives
 * the grids, and the fine one arrives after the page is readable.
 */
import { writeFileSync } from 'node:fs';
import sharp, { type Sharp } from 'sharp';
import { portrait } from '../src/config/portrait.ts';
import {
  CELL_ASPECT,
  encodeTones,
  type PortraitGrid,
  TONES,
  WALL,
} from '../src/features/portrait/model/grid.ts';

/** Every photo is analysed at this height, so blur sizes mean the same for any camera. */
const HEIGHT = 800;
/** The wall is lighter than this and nearly grey. Shadows on it are too, but skin, hair and clothes are not. */
const WALL_LIGHT = 122;
const WALL_COLOUR = 22;
/**
 * A deep shadow, like the one beside the neck, is as dark as a grey shirt. What tells them apart is that the wall is
 * smooth. `rough` is how much a pixel differs from the ones around it, on average: under 2 on the wall, and over 3
 * on the shirt.
 */
const SHADOW = { light: 92, rough: 2.6 };
/** Skin has at least this much colour. Its range of light decides the tones of the face. */
const SKIN_COLOUR = 28;
/** Space above the hair, as a fraction of the height. */
const HEADROOM = 0.03;

type Plane = { data: Float32Array; width: number; height: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

async function filter(plane: Plane, change: (image: Sharp) => Sharp): Promise<Float32Array> {
  const { width, height } = plane;
  const bytes = Buffer.from(Uint8Array.from(plane.data, (value) => clamp(Math.round(value), 0, 255)));
  const image = change(sharp(bytes, { raw: { width, height, channels: 1 } }));
  return Float32Array.from(await image.toColourspace('b-w').raw().toBuffer());
}

/** How much each pixel differs from its surroundings. The picture has whole numbers, so it is measured enlarged. */
async function roughnessOf(light: Plane): Promise<Float32Array> {
  const [size, enlarged] = [3, 8];
  const around = await filter(light, (image) => image.blur(size));
  const data = light.data.map((value, i) => Math.abs(value - (around[i] ?? value)) * enlarged);
  return (await filter({ ...light, data }, (image) => image.blur(size))).map((value) => value / enlarged);
}

/** Spreads from the borders through everything that looks like wall. Light areas inside the person stay. */
function findPerson(light: Plane, colour: Float32Array, rough: Float32Array): Float32Array {
  const { width, height } = light;
  const person = new Float32Array(width * height).fill(255);
  const queue: number[] = [];
  for (let x = 0; x < width; x++) queue.push(x);
  for (let y = 0; y < height; y++) queue.push(y * width, y * width + width - 1);

  let wall = 0;
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    const value = light.data[i] ?? 0;
    const inShadow = value > SHADOW.light && (rough[i] ?? 255) < SHADOW.rough;
    const isWall = (value > WALL_LIGHT || inShadow) && (colour[i] ?? 255) < WALL_COLOUR;
    if (!isWall || person[i] === 0) continue;
    person[i] = 0;
    wall++;
    const x = i % width;
    if (x > 0) queue.push(i - 1);
    if (x < width - 1) queue.push(i + 1);
    if (i >= width) queue.push(i - width);
    if (i < width * (height - 1)) queue.push(i + width);
  }
  const share = wall / (width * height);
  if (share < 0.1 || share > 0.9) {
    throw new Error(
      'The portrait needs one person in front of a plain, light wall. See src/config/portrait.ts.',
    );
  }
  return person;
}

/** Square from just above the hair to the bottom of the photo, centred on the head and not on the shoulders. */
function cropAroundHead({ data, width, height }: Plane) {
  const rowCount = (y: number) =>
    data.subarray(y * width, (y + 1) * width).filter((value) => value > 127).length;
  let top = 0;
  while (top < height && rowCount(top) < width * 0.02) top++;

  let sum = 0;
  let count = 0;
  for (let i = top * width; i < (top + (height - top) * 0.35) * width; i++) {
    if ((data[i] ?? 0) <= 127) continue;
    sum += i % width;
    count++;
  }
  const y = Math.max(0, Math.round(top - height * HEADROOM));
  const size = Math.min(height - y, width);
  return { x: Math.round(clamp(sum / count - size / 2, 0, width - size)), y, size };
}

/** Straight lines between the points `[input, output]`. */
function interpolate(points: [number, number][], value: number): number {
  const next = points.findIndex(([input]) => input >= value);
  const [end, start] = [points[next === -1 ? points.length - 1 : next], points[next - 1]];
  if (!end || !start || next === -1) return end?.[1] ?? 0;
  return start[1] + ((value - start[0]) / (end[0] - start[0])) * (end[1] - start[1]);
}

/** Reads a photo and returns one grid per number of columns. */
export async function buildGrids(
  photo: Buffer | string,
  columnCounts: readonly number[],
): Promise<PortraitGrid[]> {
  const { data: pixels, info } = await sharp(photo)
    .rotate()
    .flatten({ background: '#fff' })
    .toColourspace('srgb')
    .resize({ height: HEIGHT })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const light: Plane = { data: new Float32Array(width * height), width, height };
  const colour = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const [red = 0, green = 0, blue = 0] = pixels.subarray(i * channels, i * channels + 3);
    light.data[i] = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    colour[i] = Math.max(red, green, blue) - Math.min(red, green, blue);
  }

  const found = findPerson(light, colour, await roughnessOf(light));
  const person = await filter({ data: found, width, height }, (image) => image.median(9).blur(1.6));
  const crop = cropAroundHead({ data: person, width, height });

  const skin = light.data.filter((_, i) => (person[i] ?? 0) > 127 && (colour[i] ?? 0) > SKIN_COLOUR).sort();
  const shade = clamp(skin[Math.floor(skin.length * 0.03)] ?? 90, 71, 200);
  const shine = clamp(skin[Math.floor(skin.length * 0.97)] ?? 200, shade + 1, 254);
  const curve: [number, number][] = [
    [0, 0],
    [20, 0.05],
    [70, 0.26],
    [shade, 0.4],
    [shine, 0.8],
    [255, 0.86],
  ];

  // Two sizes of local contrast: one for the volume of the face, one for eyes, brows and mouth.
  const [wide, fine, medium] = await Promise.all(
    [28, 2, 8].map((sigma) => filter(light, (image) => image.blur(sigma))),
  );
  const tone = light.data.map((value, i) => {
    const volume = (value - (wide?.[i] ?? value)) * 1.5;
    const features = ((fine?.[i] ?? value) - (medium?.[i] ?? value)) * 2.2;
    return clamp(interpolate(curve, value) + ((volume + features) / 255) * portrait.contrast, 0, 0.9) / 0.9;
  });

  return columnCounts.map((columns) => {
    const rows = Math.round(columns / CELL_ASPECT);
    const levels: number[] = [];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const [left, right] = [column, column + 1].map((n) => crop.x + Math.round((n * crop.size) / columns));
        const [top, bottom] = [row, row + 1].map((n) => crop.y + Math.round((n * crop.size) / rows));
        let [inside, sum, count] = [0, 0, 0];
        for (let y = top ?? 0; y < (bottom ?? 0); y++) {
          for (let x = left ?? 0; x < (right ?? 0); x++) {
            inside += person[y * width + x] ?? 0;
            sum += tone[y * width + x] ?? 0;
            count++;
          }
        }
        levels.push(inside / count > 115 ? Math.round((sum / count) * (TONES - 1)) : WALL);
      }
    }
    return { columns, rows, cells: encodeTones(levels) };
  });
}

if (import.meta.main) {
  const { source, columns, lensColumns } = portrait;
  const save = (file: string, grids: Record<string, PortraitGrid | undefined>) => {
    const lines = Object.entries(grids).map(
      ([name, grid]) => `export const ${name}: PortraitGrid = ${JSON.stringify(grid)};\n`,
    );
    const header =
      "// Generated by `pnpm portrait:build`. Do not edit.\nimport type { PortraitGrid } from '../model/grid';\n\n";
    writeFileSync(`src/features/portrait/data/${file}`, header + lines.join(''));
    console.log(`${file}: ${Math.round(lines.join('').length / 1024)} KB`);
  };
  const [phone, desktop, fine] = await buildGrids(source, [columns.phone, columns.desktop, lensColumns]);
  save('portrait.generated.ts', { phone, desktop });
  save('portrait-lens.generated.ts', { fine });
}
