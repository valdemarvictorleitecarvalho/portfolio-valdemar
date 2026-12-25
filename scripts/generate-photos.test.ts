import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { PHOTO_WIDTHS, photos } from '../src/features/field/data/photos';
import { decodeGrid } from '../src/features/portrait/model/grid';
import { cropPhoto, printPhoto } from './generate-photos';

const DATA = 'src/features/field/data';

const picture = (shapes: string) =>
  sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
    <rect width="400" height="400" fill="#fff"/>${shapes}</svg>`),
  )
    .withExif({ IFD3: { GPSLatitude: '7/1 13/1 0/1' } })
    .jpeg()
    .toBuffer();

/** Thin stripes, which have as much contrast as text. */
const stripes = Array.from({ length: 50 }, (_, i) => `<rect x="${i * 8}" width="4" height="400"/>`).join('');

describe('cropPhoto', () => {
  it('cuts a photo of 4 by 3', async () => {
    const { width, height } = await sharp(
      await cropPhoto(await picture(''), { file: '', crop: [20, 40, 320] }),
    ).metadata();

    expect([width, height]).toEqual([320, 240]);
  });

  it('leaves nothing to read where something is private, and does not touch the rest', async () => {
    const photo = await cropPhoto(await picture(stripes), {
      file: '',
      crop: [0, 0, 400],
      blur: [[0, 0, 0.5, 1]],
    });
    const contrast = async (left: number) => {
      const half = await sharp(photo).extract({ left, top: 0, width: 180, height: 300 }).toBuffer();
      return (await sharp(half).greyscale().stats()).channels[0]?.stdev ?? 0;
    };

    expect(await contrast(10)).toBeLessThan(20);
    expect(await contrast(210)).toBeGreaterThan(100);
  });
});

describe('printPhoto', () => {
  it('gives dark cells to what is dark and light ones to what is light', async () => {
    const photo = await cropPhoto(await picture('<rect width="200" height="400"/>'), {
      file: '',
      crop: [0, 0, 400],
    });
    const grid = await printPhoto(photo, 40);
    const cells = decodeGrid(grid);
    const average = (from: number, to: number) => {
      const tones = cells.filter(({ x }) => x >= from && x < to).map(({ tone }) => tone);
      return tones.reduce((sum, tone) => sum + tone, 0) / tones.length;
    };

    expect(grid.rows).toBe(16);
    expect(cells).toHaveLength(40 * 16);
    expect(average(0, 18)).toBeLessThan(0.3);
    expect(average(22, 40)).toBeGreaterThan(0.7);
  });
});

describe('the published photos', () => {
  it('are all there, in every size', () => {
    const files = readdirSync(DATA).filter((name) => name.endsWith('.avif'));

    expect(files.toSorted((a, b) => a.localeCompare(b))).toEqual(
      Object.keys(photos)
        .flatMap((name) => PHOTO_WIDTHS.map((width) => `${name}.${width}.avif`))
        .toSorted((a, b) => a.localeCompare(b)),
    );
  });

  it('say nothing about the camera or the place', async () => {
    for (const name of readdirSync(DATA).filter((file) => file.endsWith('.avif'))) {
      const { exif, xmp, iptc } = await sharp(join(DATA, name)).metadata();
      expect([name, exif, xmp, iptc]).toEqual([name, undefined, undefined, undefined]);
    }
  });
});
