import { type PortraitGrid, TONES, WALL } from './grid';

/** A character of a face with fewer of them. `tone` is the average of the cells it covers. */
export type CoarseCell = { x: number; y: number; tone: number };

/**
 * Rewrites a grid with fewer characters per line. Each new character is the average of the cells under it, and it
 * is left out when most of them are wall.
 */
export function coarsen(
  grid: PortraitGrid,
  columns: number,
): { cells: CoarseCell[]; columns: number; rows: number } {
  const bytes = atob(grid.cells);
  const levelAt = (x: number, y: number) => {
    const i = y * grid.columns + x;
    const byte = bytes.charCodeAt(i >> 1);
    return i % 2 ? byte & 15 : byte >> 4;
  };
  const size = grid.columns / columns;
  const rows = Math.round(grid.rows / size);
  const cells: CoarseCell[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      let [sum, person, all] = [0, 0, 0];
      const [endX, endY] = [Math.min(grid.columns, (x + 1) * size), Math.min(grid.rows, (y + 1) * size)];
      for (let row = Math.floor(y * size); row < endY; row++) {
        for (let column = Math.floor(x * size); column < endX; column++) {
          const level = levelAt(column, row);
          all++;
          if (level === WALL) continue;
          person++;
          sum += level;
        }
      }
      if (person * 2 >= all && person > 0) cells.push({ x, y, tone: sum / person / (TONES - 1) });
    }
  }
  return { cells, columns, rows };
}
