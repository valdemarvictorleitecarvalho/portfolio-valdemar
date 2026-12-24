import { lines, type StationId, type Stop, stations } from '../data/map';

/** Size of the drawing, in its own pixels. */
export const MAP = { width: 1104, height: 412 };

const FIRST_LANE = 48;
const LANE = 52;

/** Height of a lane. */
export const laneAt = (lane: number) => FIRST_LANE + lane * LANE;

/**
 * Path of a line. Between two lanes it goes straight, turns 45 degrees in the middle and goes straight again. When
 * there is no room for that, it goes straight first and then down.
 */
export function routeOf(stops: readonly Stop[]): string {
  return stops
    .map(([station, lane], i) => {
      const [x, y] = [stations[station].x, laneAt(lane)];
      const before = stops[i - 1];
      if (!before) return `M${x} ${y}`;
      const [fromX, fromY] = [stations[before[0]].x, laneAt(before[1])];
      const drop = Math.abs(y - fromY);
      if (drop === 0) return `H${x}`;
      const straight = (x - fromX - drop) / 2;
      return straight < 0
        ? `H${x - 16}L${x} ${fromY + Math.sign(y - fromY) * 16}V${y}`
        : `H${fromX + straight}L${x - straight} ${y}H${x}`;
    })
    .join('');
}

/** A station as it is drawn: one mark that covers every line that stops there. */
export type Mark = { id: StationId; name: string; x: number; top: number; bottom: number; labelY: number };

/** Every station with the lanes of its lines, in reading order. */
export const marks: readonly Mark[] = (Object.keys(stations) as StationId[]).map((id) => {
  const { name, x, label } = stations[id];
  const lanes = linesAt(id).map(({ lane }) => lane);
  const [top, bottom] = [laneAt(Math.min(...lanes)), laneAt(Math.max(...lanes))];
  return { id, name, x, top, bottom, labelY: label === 'above' ? top - 24 : bottom + 24 };
});

/** Lines that stop at a station, with the lane of each one. */
export function linesAt(station: StationId) {
  return lines.flatMap(({ id, stops }) =>
    stops.flatMap(([name, lane]) => (name === station ? [{ id, lane }] : [])),
  );
}
