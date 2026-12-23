import { grow, Part, Reveal, shift, Vignette } from '../../components/vignette';
import { easeInOut, linear, ramp } from '../../model/timing';

export type Label = 'rule' | 'silence' | 'copies' | 'spare' | 'cost';
type SceneProps = { labels: Record<Label, string>; again: string };

/** Corners of the shape that stands for the rules, as in the drawing of the system. */
const hexagon = (x: number, y: number, r: number) =>
  [0, 1, 2, 3, 4, 5]
    .map((i) => {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      return `${(x + r * Math.cos(angle)).toFixed(1)},${(y + r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(' ');

function Rules({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <polygon className="v-ink v-fill-paper" points={hexagon(x, y, r)} />
      <polygon className="v-red" points={hexagon(x, y, r - 8)} />
    </>
  );
}

/** What a tool wrote, as words without letters: left and width. The ones in `FOUND` are real problems. */
const ROWS = [
  [0, 46, 56, 70, 136, 32, 178, 84, 272, 58],
  [0, 74, 84, 40, 134, 66, 210, 28, 248, 90],
  [0, 30, 40, 92, 142, 48, 200, 76, 286, 40],
  [0, 62, 72, 36, 118, 80, 208, 88, 306, 44],
  [0, 88, 98, 52, 160, 26, 196, 60, 266, 72],
].map((row, i) => ({
  y: 14 + i * 32,
  words: row.flatMap((x, j) => (j % 2 ? [] : [{ x, width: row[j + 1] ?? 0 }])),
}));
const FOUND = new Set(['1 2', '3 3', '0 0']);
/** The lens passes over a place of the text at this moment. */
const seen = (x: number) => 0.5 + (x / 360) * 2;

/** Most of what the tools say is noise. The lens crosses it, and only the real problems stay whole. */
export function Problem({ again }: SceneProps) {
  return (
    <Vignette size={[360, 160]} duration={3.6} again={again}>
      {ROWS.flatMap(({ y, words }, row) =>
        words.map(({ x, width }, i) => {
          if (FOUND.has(`${row} ${i}`))
            return (
              <g key={`${y} ${x}`}>
                <path className="v-ink" style={{ strokeWidth: 9 }} d={`M${x} ${y}h${width}`} />
                <Part pose={(now) => ({ transform: grow(x, y, ramp(now, seen(x), 0.4, easeInOut), 1) })}>
                  <path className="v-red" style={{ strokeWidth: 3 }} d={`M${x} ${y + 11}h${width}`} />
                </Part>
              </g>
            );
          // A word of noise breaks in two. The numbers only make each one fall in its own way.
          return [0, 1].map((half) => {
            const fall = 5 + ((row * 7 + i * 5 + half * 3) % 9);
            const turn = ((row * 5 + i * 3 + half * 4) % 13) - 6;
            const [left, part] = [x + (half * width) / 2, width / 2 - 2];
            const fallen = (now: number) => ramp(now, seen(left), 0.6);
            const word = {
              style: { strokeWidth: 9 },
              d: `M${left} ${y + fall}h${part}`,
              transform: `rotate(${turn} ${left} ${y + fall})`,
            };
            return (
              <Part
                key={`${y} ${x} ${half}`}
                pose={(now) => ({ transform: shift(0, -fall * (1 - fallen(now))) })}
              >
                <path opacity="0.4" {...word} />
                <Part className="v-passing" pose={(now) => ({ opacity: 1 - fallen(now) })}>
                  <path {...word} />
                </Part>
              </Part>
            );
          });
        }),
      )}
      <Part
        pose={(now) => {
          const done = ramp(now, 0.3, 2.4, linear);
          const rest = ramp(now, 2.7, 0.6, easeInOut);
          const scale = 1 + (1 - rest) * 0.9;
          return {
            transform: `translate(${-292 * (1 - done)}px, ${-32 * (1 - rest)}px) ${grow(252, 110, scale)}`,
            opacity: ramp(now, 0.1, 0.2),
          };
        }}
      >
        <g className="v-red">
          <circle cx="252" cy="110" r="54" />
          <path d="M252 50v12M252 158v12M192 110h12M300 110h12" />
        </g>
      </Part>
    </Vignette>
  );
}

const TOOLS = ['CodeRabbit', 'Copilot', 'Qodo', 'Gemini', 'Greptile', 'Cursor Bugbot'];

/** Every tool fits the same port, one after the other. The rule on the other side does not move. */
export function Port({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 192]} duration={3.4} again={again}>
      {TOOLS.map((tool, i) => {
        const y = 16 + i * 32;
        const start = 0.3 + i * 0.42;
        return (
          <g key={tool}>
            <Part pose={(now) => ({ opacity: ramp(now, start, 0.25) })}>
              <text x="0" y={y + 5}>
                {tool}
              </text>
            </Part>
            <Reveal from={104} to={204} drawn={(now) => ramp(now, start + 0.1, 0.4, easeInOut)}>
              <path className="v-ink" d={`M108 ${y}H150L190 96H204`} />
            </Reveal>
          </g>
        );
      })}
      <path className="v-ink" style={{ strokeWidth: 4 }} d="M206 82v28" />
      <Rules x={264} y={96} r={54} />
      <text className="v-middle" x="264" y="101">
        {labels.rule}
      </text>
    </Vignette>
  );
}

const HOURS = [0, 90, 180, 270];

/** The message of GitHub is lost on the way. The clock goes around, asks again and brings the answer. */
export function Clock({ labels, again }: SceneProps) {
  const line = (start: number) => (now: number) => ramp(now, start, 0.22, easeInOut);
  return (
    <Vignette size={[320, 208]} duration={3.8} again={again}>
      <path className="v-dashed" d="M84 40H232" />
      <Part
        pose={(now) => {
          const way = ramp(now, 0.4, 0.5, linear);
          const fall = ramp(now, 0.9, 0.55, easeInOut);
          return {
            transform: shift(-74 * (1 - way), -60 * (1 - fall)),
            opacity: ramp(now, 0.3, 0.1),
          };
        }}
      >
        <path className="v-ink" d="M152 94l12 12M164 94l-12 12" />
      </Part>
      <circle className="v-ink v-fill-paper" cx="158" cy="164" r="28" />
      {HOURS.map((angle) => (
        <path key={angle} className="v-ink" transform={`rotate(${angle} 158 164)`} d="M158 142v5" />
      ))}
      <Part
        pose={(now) => ({
          transform: `translate(158px, 164px) rotate(${360 * ramp(now, 1.4, 1.1, linear) - 360}deg) translate(-158px, -164px)`,
        })}
      >
        <path className="v-red" style={{ strokeWidth: 3 }} d="M158 168V146" />
      </Part>
      {(
        [
          ['M130 164H42', 130, 164, 2.5, 'across'],
          ['M42 164V64', 42, 164, 2.72, 'down'],
          ['M186 164H270', 186, 164, 3, 'across'],
          ['M270 164V86', 270, 164, 3.22, 'down'],
        ] as const
      ).map(([d, x, y, start, way]) => (
        <Part
          key={d}
          pose={(now) => {
            const drawn = line(start)(now);
            return { transform: way === 'across' ? grow(x, y, drawn, 1) : grow(x, y, 1, drawn) };
          }}
        >
          <path className="v-red" style={{ strokeWidth: 3 }} d={d} />
        </Part>
      ))}
      <rect className="v-ink v-fill-paper" x="1" y="16" width="83" height="48" />
      <text className="v-middle" x="42" y="45">
        GitHub
      </text>
      <Rules x={270} y={42} r={42} />
      <text className="v-middle" x="270" y="47">
        {labels.rule}
      </text>
    </Vignette>
  );
}

const PLACES = [0.5, 0.9, 1.4, undefined, 1.8, 2.3];
const LIMIT = 2.9;

/** Five answers arrive. One place stays empty until the time is over, and that is a result too. */
export function Silence({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 164]} duration={3.7} again={again}>
      {PLACES.map((arrives, i) => {
        const x = 1 + i * 55;
        if (arrives === undefined)
          return (
            <g key={x}>
              <rect className="v-dashed" x={x} y="1" width="43" height="76" />
              <Part pose={(now) => ({ opacity: ramp(now, LIMIT, 0.25) })}>
                <rect className="v-red v-fill-paper" x={x} y="1" width="43" height="76" />
              </Part>
              <Part pose={(now) => ({ transform: grow(x + 10, 39, ramp(now, LIMIT + 0.1, 0.3), 1) })}>
                <path className="v-red" style={{ strokeWidth: 3 }} d={`M${x + 10} 39h23`} />
              </Part>
              <Part pose={(now) => ({ opacity: ramp(now, LIMIT + 0.2, 0.3) })}>
                <text className="v-middle" x={x + 21} y="99">
                  {labels.silence}
                </text>
              </Part>
            </g>
          );
        return (
          <g key={x}>
            <rect className="v-dashed" x={x} y="1" width="43" height="76" />
            <Part
              pose={(now) => ({
                transform: shift(0, 12 * (1 - ramp(now, arrives, 0.4))),
                opacity: ramp(now, arrives, 0.2),
              })}
            >
              <rect className="v-ink v-fill-paper" x={x} y="1" width="43" height="76" />
              <path
                className="v-ink"
                style={{ strokeWidth: 4 }}
                d={`M${x + 9} 20h25M${x + 9} 34h18M${x + 9} 48h22`}
              />
            </Part>
          </g>
        );
      })}
      <path className="v-dashed" d="M1 126H319" />
      <Part pose={(now) => ({ transform: grow(1, 126, ramp(now, 0.2, LIMIT - 0.2, linear), 1) })}>
        <path className="v-red" style={{ strokeWidth: 3 }} d="M1 126H319" />
      </Part>
      <path className="v-ink" d="M1 119v14M319 119v14" />
      <text x="0" y="154">
        0
      </text>
      <text className="v-end" x="320" y="154">
        15 min
      </text>
    </Vignette>
  );
}

/** A database, as a drum. */
const drum = (x: number, y: number) =>
  `M${x} ${y}v56c0 8 16 14 36 14s36 -6 36 -14v-56c0 -8 -16 -14 -36 -14s-36 6 -36 14zM${x} ${y}c0 8 16 14 36 14s36 -6 36 -14`;

/** One database that stops for a while and comes back, with its copies. The second one was never bought. */
export function Cheap({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 148]} duration={3.6} again={again}>
      <path className="v-dashed" d={drum(16, 26)} />
      <Part pose={(now) => ({ opacity: 1 - ramp(now, 1.5, 0.2, linear) + ramp(now, 2.5, 0.25, linear) })}>
        <path className="v-ink v-fill-paper" d={drum(16, 26)} />
        <path className="v-red" style={{ strokeWidth: 3 }} d="M36 66h32" />
      </Part>
      {[0, 1, 2].map((i) => (
        <Part
          key={i}
          pose={(now) => {
            const done = ramp(now, 0.3 + i * 0.35, 0.45, easeInOut);
            return { transform: shift(-52 * (1 - done), 0), opacity: ramp(now, 0.3 + i * 0.35, 0.15) };
          }}
        >
          <rect className="v-ink v-fill-paper" x={112 + i * 12} y={34 + i * 12} width="34" height="42" />
        </Part>
      ))}
      <path className="v-dashed" d={drum(232, 26)} />
      <text className="v-middle v-ink-text" x="52" y="138">
        {labels.cost}
      </text>
      <text className="v-middle" x="141" y="138">
        {labels.copies}
      </text>
      <text className="v-middle" x="268" y="138">
        {labels.spare}
      </text>
    </Vignette>
  );
}

const SQUARE = 14;
/** The two that no test covers. Where they are means nothing. */
const UNCOVERED = new Set([47, 72]);
const squares = Array.from({ length: 100 }, (_, i) => ({
  i,
  d: `M${1 + Math.floor(i / 5) * 18} ${1 + (i % 5) * 18}h${SQUARE}v${SQUARE}h-${SQUARE}z`,
}));
const pathOf = (covered: boolean) =>
  squares
    .filter(({ i }) => UNCOVERED.has(i) !== covered)
    .map(({ d }) => d)
    .join('');

/** One square for each part in a hundred of the code. The tests cover 98. */
export function Result({ again }: SceneProps) {
  return (
    <Vignette size={[456, 90]} duration={3} again={again}>
      <path d={pathOf(true)} />
      <path className="v-red" d={pathOf(false)} />
      <Reveal from={0} to={360} drawn={(now) => Math.floor(ramp(now, 0.3, 2, easeInOut) * 20) / 20}>
        <path className="v-fill-ink" d={pathOf(true)} />
      </Reveal>
      <Part pose={(now) => ({ opacity: ramp(now, 2.3, 0.4) })}>
        <text className="v-number" x="372" y="55">
          98%
        </text>
      </Part>
    </Vignette>
  );
}
