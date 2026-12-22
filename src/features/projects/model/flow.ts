/** Place of a node on a grid of three columns: column and row, from the top left. */
export type Cell = readonly [number, number];

/** A part of the system. The core is the one that the others are plugged into. */
export type FlowNode = { id: string; at: Cell; core?: boolean };

/** Something that goes from one part to another. A lost one never arrives. */
export type FlowStep = { from: string; to: string; lost?: boolean };

/** A part as it is drawn, by its middle and half of each side. */
export type Box = { id: string; x: number; y: number; halfWidth: number; halfHeight: number; core: boolean };

/** Measures of the two drawings of a flow: one for large screens and one for phones. */
export const FORMATS = {
  wide: { width: 720, row: 132, box: [152, 56] },
  tall: { width: 344, row: 116, box: [100, 48] },
} as const;

export type FlowFormat = keyof typeof FORMATS;

const COLUMNS = 3;
/** The core is round, so it takes the same room in every direction. */
const CORE = 50;

/** Places the nodes in one of the formats, and says how tall the drawing is. */
export function layOut(nodes: readonly FlowNode[], format: FlowFormat): { boxes: Box[]; height: number } {
  const { width, row, box } = FORMATS[format];
  const rows = Math.max(...nodes.map(({ at }) => at[1])) + 1;
  const boxes = nodes.map(({ id, at: [column, line], core = false }) => ({
    id,
    core,
    // The outer columns touch the edges, so the lines between them are as long as possible.
    x: box[0] / 2 + 2 + (column * (width - box[0] - 4)) / (COLUMNS - 1),
    y: (line + 0.5) * row,
    halfWidth: core ? CORE : box[0] / 2,
    halfHeight: core ? CORE : box[1] / 2,
  }));
  return { boxes, height: rows * row };
}

/** How far from the middle of a box a line towards another point leaves it, as a fraction of the line. */
function edgeOf(box: Box, dx: number, dy: number) {
  if (box.core) return CORE / Math.hypot(dx, dy);
  return Math.min(
    dx ? box.halfWidth / Math.abs(dx) : Number.POSITIVE_INFINITY,
    dy ? box.halfHeight / Math.abs(dy) : Number.POSITIVE_INFINITY,
  );
}

/** The straight line between two boxes, from edge to edge. */
export function lineBetween(from: Box, to: Box): { x1: number; y1: number; x2: number; y2: number } {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const [start, end] = [edgeOf(from, dx, dy), 1 - edgeOf(to, dx, dy)];
  return {
    x1: from.x + dx * start,
    y1: from.y + dy * start,
    x2: from.x + dx * end,
    y2: from.y + dy * end,
  };
}

/** Name of a connection, the same in both directions. */
export const linkId = ({ from, to }: FlowStep) => [from, to].sort().join('-');

/** Every connection that any scenario uses, once. */
export function linksOf(scenarios: readonly { steps: readonly FlowStep[] }[]): FlowStep[] {
  const links = new Map<string, FlowStep>();
  for (const step of scenarios.flatMap(({ steps }) => steps)) {
    if (!links.has(linkId(step))) links.set(linkId(step), { from: step.from, to: step.to });
  }
  return [...links.values()];
}
