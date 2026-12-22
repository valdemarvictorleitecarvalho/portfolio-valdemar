/** Height of a character cell divided by its width, in Martian Mono with a comfortable line. */
export const CELL_ASPECT = 1.865;

/** Tone levels of a cell. With the wall marker they fit in 4 bits. */
export const TONES = 15;

/** Marks a cell of the wall, where nothing is drawn. */
export const WALL = 15;

/** A portrait as text: one number per cell, packed two per byte in base64. */
export type PortraitGrid = { columns: number; rows: number; cells: string };

/** A character of the face. `tone` goes from 0, black, to 1, the brightest skin. */
export type Cell = { x: number; y: number; tone: number };

/** Packs tone levels into text small enough to ship with the page. */
export function encodeTones(levels: readonly number[]): string {
  let bytes = '';
  for (let i = 0; i < levels.length; i += 2) {
    bytes += String.fromCharCode(((levels[i] ?? WALL) << 4) | (levels[i + 1] ?? WALL));
  }
  return btoa(bytes);
}

/** Lists the cells of the person. The wall is left out, which is about half of the grid. */
export function decodeGrid({ columns, rows, cells }: PortraitGrid): Cell[] {
  const bytes = atob(cells);
  const list: Cell[] = [];
  for (let i = 0; i < columns * rows; i++) {
    const byte = bytes.charCodeAt(i >> 1);
    const level = i % 2 ? byte & 15 : byte >> 4;
    if (level !== WALL) list.push({ x: i % columns, y: Math.floor(i / columns), tone: level / (TONES - 1) });
  }
  return list;
}
