import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { decodeGrid } from '../src/features/portrait/model/grid';
import { buildGrids } from './generate-ascii';

/** A made-up photo: light wall, a grey shadow on it, dark hair, a face lit from the right, a dark shirt. */
const photo = (faceX = 200) =>
  sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect width="400" height="400" fill="#e8e8e6"/>
      <ellipse cx="${faceX - 70}" cy="200" rx="60" ry="120" fill="#a8a9a4"/>
      <rect x="${faceX - 130}" y="320" width="260" height="80" fill="#3c4b46"/>
      <ellipse cx="${faceX}" cy="190" rx="80" ry="130" fill="#c99d84"/>
      <rect x="${faceX - 80}" y="150" width="80" height="120" fill="#8c6450"/>
      <ellipse cx="${faceX}" cy="90" rx="80" ry="45" fill="#070601"/>
    </svg>`),
  )
    .png()
    .toBuffer();

const cellsOf = async (image: Buffer) => {
  const [grid] = await buildGrids(image, [80]);
  if (!grid) throw new Error('no grid');
  const cells = decodeGrid(grid);
  return {
    grid,
    cells,
    /** Tone at a fraction of the portrait, or undefined on the wall. */
    at: (x: number, y: number) =>
      cells.find((cell) => cell.x === Math.floor(x * grid.columns) && cell.y === Math.floor(y * grid.rows))
        ?.tone,
  };
};

describe('buildGrids', () => {
  it('removes the wall and the shadow on it, and keeps the person', async () => {
    const { at } = await cellsOf(await photo());

    expect(at(0.03, 0.03)).toBeUndefined();
    expect(at(0.97, 0.4)).toBeUndefined();
    expect(at(0.2, 0.45)).toBeUndefined();
    expect(at(0.5, 0.45)).toBeDefined();
    expect(at(0.5, 0.95)).toBeDefined();
  });

  it('removes a shadow as dark as the shirt, and keeps the shirt because it has a texture', async () => {
    const stripes = Array.from({ length: 10 }, (_, i) => `<rect y="${322 + i * 8}" width="400" height="4"/>`);
    const image = await sharp(
      Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
        <rect width="400" height="400" fill="#e8e8e6"/>
        <filter id="soft"><feGaussianBlur stdDeviation="8"/></filter>
        <rect x="70" y="230" width="100" height="100" fill="#6e706e" filter="url(#soft)"/>
        <rect y="320" width="400" height="80" fill="#4a4e4c"/>
        <g fill="#6e7270">${stripes.join('')}</g>
        <ellipse cx="200" cy="190" rx="80" ry="130" fill="#c99d84"/>
        <ellipse cx="200" cy="90" rx="80" ry="45" fill="#070601"/>
      </svg>`),
    )
      .png()
      .toBuffer();
    const { cells, grid, at } = await cellsOf(image);
    const shirt = cells.filter(({ y }) => y === grid.rows - 2);

    expect(at(0.22, 0.65)).toBeUndefined();
    expect(at(0.5, 0.6)).toBeDefined();
    expect(shirt.length).toBeGreaterThan(grid.columns * 0.95);
  });

  it('keeps the order of the tones: hair, shaded skin, lit skin', async () => {
    const { at } = await cellsOf(await photo());
    const [hair = 9, shaded = 9, lit = 0] = [at(0.5, 0.1), at(0.42, 0.45), at(0.58, 0.45)];

    expect(hair).toBeLessThan(shaded);
    expect(shaded).toBeLessThan(lit);
  });

  it('follows the head when the person is not centred (CA4)', async () => {
    const { at } = await cellsOf(await photo(170));

    expect(at(0.5, 0.45)).toBeDefined();
    expect(at(0.5, 0.1)).toBeLessThan(0.2);
  });

  it('crops a square around the head of a wide photo, without stretching it', async () => {
    const wide = await sharp(await photo())
      .extend({ left: 300, right: 100, background: '#e8e8e6' })
      .png()
      .toBuffer();
    const [square, cropped] = await Promise.all([cellsOf(await photo()), cellsOf(wide)]);
    const places = ({ cells }: typeof square) => new Set(cells.map(({ x, y }) => `${x},${y}`));
    const [expected, found] = [places(square), places(cropped)];
    const different = [...expected, ...found].filter((place) => !expected.has(place) || !found.has(place));

    expect(cropped.grid.rows).toBe(square.grid.rows);
    expect(different.length).toBeLessThan(expected.size * 0.05);
  });

  it('keeps the head in the middle of a tall photo', async () => {
    const tall = await sharp(await photo())
      .extend({ bottom: 200, background: '#3c4b46' })
      .png()
      .toBuffer();
    const { cells, grid } = await cellsOf(tall);
    const hair = cells.filter(({ y }) => y === Math.floor(grid.rows * 0.15));
    const middle = hair.reduce((sum, { x }) => sum + x + 0.5, 0) / hair.length;

    expect(hair.length).toBeGreaterThan(0);
    expect(Math.abs(middle - grid.columns / 2)).toBeLessThan(2);
  });

  it('explains what is wrong with a photo without a plain light wall', async () => {
    const dark = await sharp({ create: { width: 200, height: 200, channels: 3, background: '#223' } })
      .png()
      .toBuffer();

    await expect(buildGrids(dark, [80])).rejects.toThrow(/plain, light wall/);
  });
});
