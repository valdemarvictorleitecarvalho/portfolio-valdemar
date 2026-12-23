/** Who points in a demonstration: the lens of an inspection, or the pen that draws a day. */
export type MarkKind = 'lens' | 'pen';

const PAD: Record<MarkKind, number> = { lens: 14, pen: 9 };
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

type MarkProps = {
  kind: MarkKind;
  /** Size of what is marked. Without it, the mark is the one of the legend. */
  width?: number;
  height?: number;
};

/** The mark of the project around a place to press. In the margin the same mark explains what to do. */
export function Mark({ kind, width, height }: MarkProps) {
  const small = width === undefined || height === undefined;
  const pad = small ? 0 : PAD[kind];
  const w = (width ?? LEGEND) + pad * 2;
  const h = (height ?? LEGEND) + pad * 2;
  const tick = small ? 8 : 11;
  const shape =
    kind === 'pen' ? (
      <path d={loop(w, h, small ? 1 : 0.62)} />
    ) : (
      <>
        <rect x="3" y="3" width={w - 6} height={h - 6} rx={(h - 6) / 2} />
        <path
          d={`M${w / 2} -5V${tick}M${w / 2} ${h - tick}V${h + 5}M-5 ${h / 2}H${tick}M${w - tick} ${h / 2}H${w + 5}`}
        />
      </>
    );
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
