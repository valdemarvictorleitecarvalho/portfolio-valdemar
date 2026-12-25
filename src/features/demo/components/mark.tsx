import type { ReactNode } from 'react';
import type { MarkKind } from '../model/scene';

/** Space between what is marked and the mark. */
const PAD: Record<MarkKind, number> = { lens: 14, pen: 9, cut: 11, route: 9 };
/** Size of the mark in the legend, where it goes around nothing. */
const LEGEND = 28;

/** A loop as a hand draws it: it starts a little inside, and passes over its own start. */
function loop(width: number, height: number, roundness: number) {
  const points = Array.from({ length: 81 }, (_, i) => {
    const turn = i / 80;
    const angle = -2.1 + turn * 6.75;
    const reach = turn * 6 - 7;
    // Below 1 it opens the corners, so the loop follows a wide button instead of crossing it.
    const corner = (value: number) => Math.sign(value) * Math.abs(value) ** roundness;
    const x = width / 2 + (width / 2 + reach) * corner(Math.cos(angle));
    const y = height / 2 + (height / 2 + reach) * corner(Math.sin(angle));
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join('L')}`;
}

/** Each mark as lines in a box of a width and a height. `small` is the one of the legend. */
const SHAPES: Record<MarkKind, (width: number, height: number, small: boolean) => ReactNode> = {
  lens: (w, h, small) => {
    const tick = small ? 8 : 11;
    return (
      <>
        <rect x="3" y="3" width={w - 6} height={h - 6} rx={(h - 6) / 2} />
        <path
          d={`M${w / 2} -5V${tick}M${w / 2} ${h - tick}V${h + 5}M-5 ${h / 2}H${tick}M${w - tick} ${h / 2}H${w + 5}`}
        />
      </>
    );
  },
  pen: (w, h, small) => <path d={loop(w, h, small ? 1 : 0.62)} />,
  // The marks that a printer follows to trim a sheet.
  cut: (w, h, small) => {
    const arm = small ? 8 : 13;
    const corners = [
      `M2 ${arm}V2H${arm}`,
      `M${w - arm} 2H${w - 2}V${arm}`,
      `M${w - 2} ${h - arm}V${h - 2}H${w - arm}`,
      `M${arm} ${h - 2}H2V${h - arm}`,
    ];
    return <path d={small ? `${corners.join('')}M9 ${h - 9}L${w - 9} 9` : corners.join('')} />;
  },
  // A stop of the route, which arrives from the left.
  route: (w, h, small) =>
    small ? (
      <>
        <circle cx={w / 2} cy={h / 2} r="9" />
        <circle className="demo-mark-dot" cx={w / 2} cy={h / 2} r="3" />
      </>
    ) : (
      <>
        <rect x="2" y="2" width={w - 4} height={h - 4} rx="10" />
        <circle className="demo-mark-dot" cx="2" cy={h / 2} r="5" />
      </>
    ),
};

type MarkProps = {
  kind: MarkKind;
  /** Size of what is marked. Without it, the mark is the one of the legend. */
  width?: number;
  height?: number;
};

/** The mark of the project around a place to press. In the margin the same mark explains what to do. */
export function Mark({ kind, width, height }: Readonly<MarkProps>) {
  const small = width === undefined || height === undefined;
  const pad = small ? 0 : PAD[kind];
  const w = (width ?? LEGEND) + pad * 2;
  const h = (height ?? LEGEND) + pad * 2;
  const shape = SHAPES[kind](w, h, small);
  return (
    <svg
      className="demo-mark"
      viewBox={`0 0 ${w} ${h}`}
      style={{ left: -pad, top: -pad, width: w, height: h }}
      aria-hidden="true"
    >
      <g className="demo-mark-halo">{shape}</g>
      <g>{shape}</g>
    </svg>
  );
}
