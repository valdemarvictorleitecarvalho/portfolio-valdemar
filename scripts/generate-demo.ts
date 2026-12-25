/**
 * Turns the pictures of a path through an app into the images of its demonstration.
 *
 * A press usually changes a small part of the screen. So the first state of each screen is stored whole, and the ones
 * after it only as the part that changed, to be placed over it. The path is described in
 * `src/features/demo/data/<project>/path.ts`.
 *
 * The folder has `<project>-<state>.png` for each state, and `<project>.json` with the place of what is pressed, in
 * pixels of the app. Wide screens are taken at twice their size and phone ones at three times.
 *
 * Usage: `pnpm demo:build <folder> [project]`
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { DemoPath, Rect, States } from '../src/features/demo/model/states.ts';
import { chosen } from './chosen.ts';

const DATA = 'src/features/demo/data';
/** A little under the screens of the site, because a state is on the page for a few seconds and never enlarged. */
const QUALITY = { quality: 55, chromaSubsampling: '4:4:4', effort: 6 } as const;
/** Difference of colour that counts as a change. Below it there is only the noise of drawing the page again. */
const CHANGE = 6;
/** Pixels of the app around a change. The compression blurs the edge of an image, and there it falls on equal pixels. */
const MARGIN = 2;

/** The smallest part of the screen, in pixels of the app, that holds everything that changed. */
export async function changeBetween(
  before: Buffer | string,
  after: Buffer | string,
  density: number,
): Promise<Rect> {
  const read = (image: Buffer | string) =>
    sharp(image).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const [old, now] = await Promise.all([read(before), read(after)]);
  const { width, height, channels } = now.info;
  if (old.info.width !== width || old.info.height !== height)
    throw new Error('The two states of a screen must have the same size');

  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let i = 0; i < now.data.length; i++) {
    if (Math.abs((now.data[i] ?? 0) - (old.data[i] ?? 0)) <= CHANGE) continue;
    const pixel = Math.floor(i / channels);
    const [x, y] = [pixel % width, Math.floor(pixel / width)];
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < 0) throw new Error('Nothing changed between the two states');

  const from = (value: number) => Math.max(0, Math.floor(value / density) - MARGIN);
  const to = (value: number, limit: number) =>
    Math.min(limit / density, Math.ceil((value + 1) / density) + MARGIN);
  const [x, y] = [from(left), from(top)];
  return [x, y, to(right, width) - x, to(bottom, height) - y];
}

async function build(folder: string, project: string) {
  const path: DemoPath = (await import(join(process.cwd(), DATA, project, 'path.ts'))).default;
  const places: States['places'] = JSON.parse(readFileSync(join(folder, `${project}.json`), 'utf8'));
  const pictureOf = (state: string) => join(folder, `${project}-${state}.png`);
  const images: States['images'] = {};
  let total = 0;

  const save = async (name: string, state: string, rect: Rect, density: number) => {
    const [left, top, width, height] = rect.map((value) => Math.round(value * density)) as Rect;
    const image = await sharp(pictureOf(state))
      .extract({ left, top, width, height })
      .avif(QUALITY)
      .toBuffer();
    writeFileSync(join(DATA, project, `${name}.avif`), image);
    images[name] = rect;
    total += image.length;
    console.log(`${project}/${name}: ${rect.join(' ')}, ${(image.length / 1024).toFixed(1)} KB`);
  };

  for (const { name, over } of path.states) {
    const { width = 0, height = 0 } = await sharp(pictureOf(name)).metadata();
    const density = width / path.width;
    const rect: Rect = over
      ? await changeBetween(pictureOf(over), pictureOf(name), density)
      : [0, 0, path.width, height / density];
    await save(name, name, rect, density);
  }
  for (const { name, from, rect } of path.pieces ?? []) {
    const { width = 0 } = await sharp(pictureOf(from)).metadata();
    await save(name, from, rect, width / path.width);
  }

  const states: States = { images, places };
  // One line for each entry, so a new capture is easy to compare with the one before.
  const text = JSON.stringify(states, null, 2).replace(
    /\[\s+([^\]]+?)\s+\]/g,
    (_, list: string) => `[${list.replace(/\s+/g, ' ')}]`,
  );
  writeFileSync(join(DATA, project, 'states.generated.json'), `${text}\n`);
  console.log(`${project}: ${(total / 1024).toFixed(0)} KB`);
}

if (import.meta.main) {
  const [folder, only] = process.argv.slice(2);
  if (!folder) throw new Error('Which folder has the states? pnpm demo:build <folder> [project]');
  const projects = readdirSync(DATA).filter((name) => existsSync(join(DATA, name, 'path.ts')));
  for (const project of chosen(projects, only, 'project')) await build(folder, project);
}
