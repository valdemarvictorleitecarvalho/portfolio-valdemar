import type { Place } from './scale';

/** The states, in the order of their letters. The position of each one is how the grid names it. */
export const STATES = [
  'AC',
  'AL',
  'AM',
  'AP',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MG',
  'MS',
  'MT',
  'PA',
  'PB',
  'PE',
  'PI',
  'PR',
  'RJ',
  'RN',
  'RO',
  'RR',
  'RS',
  'SC',
  'SE',
  'SP',
  'TO',
] as const;
/** Short name of a state of Brazil. */
export type State = (typeof STATES)[number];

/** A piece of the map as characters. The edges are in degrees. */
export type MapGrid = {
  columns: number;
  rows: number;
  west: number;
  east: number;
  north: number;
  south: number;
  /** One letter for each state, or a dot for the sea and the neighbours, after how many times it repeats. */
  cells: string;
};

/** A character of the map. A state is written with its two letters, one after the other. */
export type MapCell = { x: number; y: number; state: State };

const NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZa';
const NOTHING = '.';

/** Packs the states of a grid, row by row. Neighbours are nearly always the same, so repetitions are counted. */
export function encodeMap(states: readonly (State | null)[]): string {
  let packed = '';
  for (let i = 0; i < states.length; ) {
    let end = i;
    while (end < states.length && states[end] === states[i]) end++;
    const state = states[i];
    packed += `${end - i > 1 ? end - i : ''}${state ? NAMES[STATES.indexOf(state)] : NOTHING}`;
    i = end;
  }
  return packed;
}

/** Lists the cells that belong to a state. */
export function decodeMap({ columns, cells }: MapGrid): MapCell[] {
  const list: MapCell[] = [];
  let at = 0;
  for (const [, times = '', name = ''] of cells.matchAll(/(\d*)([A-Za-z.])/g)) {
    const end = at + (Number(times) || 1);
    const state = STATES[NAMES.indexOf(name)];
    for (; at < end; at++) if (state) list.push({ x: at % columns, y: Math.floor(at / columns), state });
  }
  return list;
}

/** Where a place is on a piece of the map, as fractions of its width and of its height. */
export const placeOn = ({ west, east, north, south }: MapGrid, { latitude, longitude }: Place) => ({
  x: (longitude - west) / (east - west),
  y: (north - latitude) / (north - south),
});

/** The states under a straight line, and how much of the line is behind when it enters each one. */
export function crossedBy(grid: MapGrid, from: Place, to: Place): { state: State; at: number }[] {
  const cells = new Map(decodeMap(grid).map(({ x, y, state }) => [y * grid.columns + x, state]));
  const [start, end] = [placeOn(grid, from), placeOn(grid, to)];
  const found = new Map<State, number>();
  const steps = grid.columns * 4;
  for (let i = 0; i <= steps; i++) {
    const at = i / steps;
    const column = Math.floor((start.x + (end.x - start.x) * at) * grid.columns);
    const row = Math.floor((start.y + (end.y - start.y) * at) * grid.rows);
    const state = cells.get(row * grid.columns + column);
    if (state && !found.has(state)) found.set(state, at);
  }
  return [...found].map(([state, at]) => ({ state, at }));
}
