import type { Point } from '@/shared/lib/projection';
import type { Layout } from './scene';

const HEAD = 14;
const CORNER = 8;
/** From the start of a line to a place under the last word. */
const UNDER = { x: 28, y: 16 };

/**
 * The line from the end of an explanation to the place it talks about. An inspection uses straight segments, like the
 * dimensions of a drawing, and a day uses one curve. On a phone the explanation is above, so the line goes down.
 */
export function leaderPath(start: Point, end: Point, curved: boolean, layout: Layout, width: number): string {
  const [x, y] = [start.x.toFixed(1), start.y.toFixed(1)];
  const [endX, endY] = [end.x.toFixed(1), end.y.toFixed(1)];
  if (layout === 'wide') {
    const across = end.x - start.x;
    if (curved)
      return `M${x} ${y}C${start.x + across * 0.55} ${y} ${end.x - across * 0.45} ${endY} ${endX} ${endY}`;
    const turn = Math.max(start.x, end.x - Math.abs(end.y - start.y) - HEAD);
    return `M${x} ${y}H${turn.toFixed(1)}L${(end.x - HEAD).toFixed(1)} ${endY}H${endX}`;
  }
  const side = Math.min(width - CORNER, Math.max(end.x, start.x + HEAD + CORNER));
  if (curved) {
    if (end.x >= start.x) return `M${x} ${y}C${side + 24} ${y} ${endX} ${end.y - 40} ${endX} ${endY}`;
    // What it talks about is behind the words, so the line leaves from under the last one.
    const [under, below] = [start.x - UNDER.x, start.y + UNDER.y];
    return `M${under} ${below}C${under} ${end.y} ${end.x + 40} ${endY} ${endX} ${endY}`;
  }
  const down = `M${x} ${y}H${side - CORNER}L${side} ${start.y + CORNER}`;
  return side - end.x < 1 ? `${down}V${endY}` : `${down}V${end.y - CORNER}L${side - CORNER} ${endY}H${endX}`;
}
