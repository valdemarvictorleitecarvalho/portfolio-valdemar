import type { Point } from '@/shared/lib/projection';
import type { Layout, MarkKind } from './scene';

const HEAD = 14;
const CORNER = 8;
/** From the start of a line to a place under the last word. */
const UNDER = { x: 28, y: 16 };

/** Two turns of a quarter of a circle, as in the map of a subway. They get smaller when there is no room. */
function route(start: Point, end: Point): string {
  const down = Math.sign(end.y - start.y);
  const turn = Math.max(start.x, end.x - 40);
  const radius = Math.min(14, Math.abs(end.y - start.y) / 2, Math.max(0, turn - start.x), end.x - turn);
  if (radius < 1) return `M${start.x} ${start.y}L${end.x} ${end.y}`;
  return [
    `M${start.x} ${start.y}H${turn - radius}`,
    `Q${turn} ${start.y} ${turn} ${start.y + radius * down}`,
    `V${end.y - radius * down}`,
    `Q${turn} ${end.y} ${turn + radius} ${end.y}H${end.x}`,
  ].join('');
}

/**
 * The line from the end of an explanation to the place it talks about. An inspection measures with straight segments,
 * a day is one curve, a cut goes straight across, and a route turns like a map. On a phone the explanation is above,
 * so the line goes down.
 */
export function leaderPath(from: Point, to: Point, kind: MarkKind, layout: Layout, width: number): string {
  const round = ({ x, y }: Point) => ({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
  const [start, end] = [round(from), round(to)];
  if (layout === 'wide') {
    const across = end.x - start.x;
    if (kind === 'pen')
      return `M${start.x} ${start.y}C${start.x + across * 0.55} ${start.y} ${end.x - across * 0.45} ${end.y} ${end.x} ${end.y}`;
    if (kind === 'cut') return `M${start.x} ${start.y}H${start.x + HEAD}L${end.x} ${end.y}`;
    if (kind === 'route') return route(start, end);
    const turn = Math.max(start.x, end.x - Math.abs(end.y - start.y) - HEAD);
    return `M${start.x} ${start.y}H${turn}L${end.x - HEAD} ${end.y}H${end.x}`;
  }
  const side = Math.min(width - CORNER, Math.max(end.x, start.x + HEAD + CORNER));
  if (kind === 'pen') {
    if (end.x >= start.x)
      return `M${start.x} ${start.y}C${side + 24} ${start.y} ${end.x} ${end.y - 40} ${end.x} ${end.y}`;
    // What it talks about is behind the words, so the line leaves from under the last one.
    const [under, below] = [start.x - UNDER.x, start.y + UNDER.y];
    return `M${under} ${below}C${under} ${end.y} ${end.x + 40} ${end.y} ${end.x} ${end.y}`;
  }
  const down = `M${start.x} ${start.y}H${side - CORNER}L${side} ${start.y + CORNER}`;
  return side - end.x < 1
    ? `${down}V${end.y}`
    : `${down}V${end.y - CORNER}L${side - CORNER} ${end.y}H${end.x}`;
}
