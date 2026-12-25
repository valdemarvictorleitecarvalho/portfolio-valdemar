import type { CSSProperties, ReactNode } from 'react';
import type { Place } from '../model/architecture';

/** A knot between two places. `bend` moves its middle away from a straight line. */
export type Wire = { from: Place; to: Place; weight?: number; bend?: number };

const path = ({ from, to, bend = 0 }: Wire) =>
  `M${from.x * 100} ${from.y * 100}Q${((from.x + to.x) / 2 + bend) * 100} ${((from.y + to.y) / 2 + bend) * 100} ${to.x * 100} ${to.y * 100}`;

type DiagramProps = {
  pieces: readonly string[];
  places: readonly Place[];
  wires: readonly Wire[];
  /** How many pieces, from the first, the pen marks. */
  marked?: number;
  /** What is drawn behind the pieces, in a box of 100 by 100. */
  children?: ReactNode;
};

/**
 * Pieces of a system and what knows what. The words are HTML over the lines, so they keep their size when the drawing
 * changes its own, and each piece moves with `transform` alone.
 */
export function Diagram({ pieces, places, wires, marked = 0, children }: Readonly<DiagramProps>) {
  return (
    <div className="diagram">
      <div className="diagram-room">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {children}
          {wires.map((wire, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a wire is its position in the list
            <path key={i} d={path(wire)} style={{ opacity: wire.weight ?? 1 }} />
          ))}
        </svg>
        <ul>
          {pieces.map((piece, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: a piece keeps its position and changes its name
              key={i}
              data-marked={i < marked || undefined}
              style={{ '--x': places[i]?.x, '--y': places[i]?.y } as CSSProperties}
            >
              {piece}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
