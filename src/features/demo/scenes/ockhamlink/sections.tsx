import { grow, Part, Reveal, shift, Vignette } from '../../components/vignette';
import { easeInOut, linear, ramp } from '../../model/timing';

export type Label = 'counter' | 'code' | 'address' | 'files' | 'container' | 'running' | 'openCode';
type SceneProps = { labels: Record<Label, string>; again: string };

/** The address as blocks, one for each part of it: left and width. The first two are what stays. */
const BLOCKS = [
  [14, 34],
  [54, 40],
  [100, 56],
  [162, 30],
  [198, 44],
  [248, 62],
  [316, 38],
] as const;
const KEPT = 2;
const CUT = { x: 97, at: 1.1 };

/** A long address does not fit on the poster. The blade cuts it, and what is left fits. */
export function Problem({ again }: SceneProps) {
  return (
    <Vignette size={[360, 132]} duration={2.8} again={again}>
      <rect className="v-ink v-fill-paper" x="2" y="8" width="104" height="116" />
      <path d="M18 88h72M18 102h48" />
      {BLOCKS.map(([x, width], i) => {
        const block = (
          <path
            className={i < KEPT ? 'v-red' : 'v-ink'}
            style={{ strokeWidth: 12 }}
            d={`M${x} 48h${width}`}
          />
        );
        if (i < KEPT) return <g key={x}>{block}</g>;
        // What falls stays on the ground, faint, so the still picture tells the same story.
        const [fall, turn] = [44 + ((i * 11) % 18), i % 2 ? 9 : -12];
        const fallen = (now: number) => ramp(now, CUT.at + 0.15 + i * 0.07, 0.6, easeInOut);
        return (
          <Part key={x} pose={(now) => ({ transform: shift(0, -fall * (1 - fallen(now))) })}>
            <g opacity="0.3" transform={`translate(0 ${fall}) rotate(${turn} ${x + width / 2} 48)`}>
              {block}
            </g>
            <Part className="v-passing" pose={(now) => ({ opacity: 1 - fallen(now) })}>
              <g transform={`translate(0 ${fall})`}>{block}</g>
            </Part>
          </Part>
        );
      })}
      <Part
        pose={(now) => {
          const down = ramp(now, CUT.at - 0.25, 0.3, linear);
          return {
            transform: shift(-14 * (1 - down), -52 * (1 - down)),
            opacity: ramp(now, CUT.at - 0.3, 0.1),
          };
        }}
      >
        <path className="v-red" style={{ strokeWidth: 3 }} d={`M${CUT.x + 14} 22L${CUT.x} 74`} />
      </Part>
    </Vignette>
  );
}

/** Two requests that arrive together, with the numbers and the codes that the app would give them. */
const REQUESTS = [
  { y: 34, number: '1042', code: 'KWe5Q8', late: 0 },
  { y: 106, number: '1043', code: 'heUBvQ', late: 0.45 },
];

/** Two requests at the same time. The counter answers one after the other, so each one has its own code. */
export function Counter({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 164]} duration={3.2} again={again}>
      <rect className="v-ink v-fill-paper" x="104" y="8" width="88" height="124" />
      <text className="v-middle" x="148" y="154">
        {labels.counter}
      </text>
      {REQUESTS.map(({ y, number, code, late }) => (
        <g key={number}>
          <path className="v-dashed" d={`M20 ${y}H104`} />
          <Part
            pose={(now) => {
              const way = ramp(now, 0.3, 0.7, easeInOut);
              return { transform: shift(-84 * (1 - way), 0), opacity: ramp(now, 0.2, 0.1) };
            }}
          >
            <circle className="v-fill-ink" cx="104" cy={y} r="6" />
          </Part>
          <Part
            pose={(now) => ({
              transform: shift(0, 14 * (1 - ramp(now, 1.1 + late, 0.3))),
              opacity: ramp(now, 1.1 + late, 0.2),
            })}
          >
            <text className="v-middle v-code" x="148" y={y + 5}>
              {number}
            </text>
          </Part>
          <Reveal from={192} to={236} drawn={(now) => ramp(now, 1.5 + late, 0.3, easeInOut)}>
            <path className="v-red" style={{ strokeWidth: 3 }} d={`M194 ${y}H236`} />
          </Reveal>
          <Part pose={(now) => ({ opacity: ramp(now, 1.75 + late, 0.25) })}>
            <text className="v-code v-ink-text" x="246" y={y + 5}>
              {code}
            </text>
          </Part>
        </g>
      ))}
    </Vignette>
  );
}

/** The same link saved twice: from the code to the address, and from the address to the code. */
export function BothWays({ labels, again }: SceneProps) {
  const ways = [
    { y: 34, d: 'M104 34H212', head: 'M204 26L212 34L204 42', x: 104, start: 0.5 },
    { y: 66, d: 'M216 66H108', head: 'M116 58L108 66L116 74', x: 216, start: 1.5 },
  ];
  return (
    <Vignette size={[320, 104]} duration={2.8} again={again}>
      <rect className="v-ink v-fill-paper" x="1" y="8" width="96" height="84" />
      <text className="v-middle" x="49" y="55">
        {labels.code}
      </text>
      <rect className="v-ink v-fill-paper" x="223" y="8" width="96" height="84" />
      <text className="v-middle" x="271" y="55">
        {labels.address}
      </text>
      {ways.map(({ y, d, head, x, start }) => (
        <g key={d}>
          <Part pose={(now) => ({ transform: grow(x, y, ramp(now, start, 0.6, easeInOut), 1) })}>
            <path className="v-red" style={{ strokeWidth: 3 }} d={d} />
          </Part>
          <Part pose={(now) => ({ opacity: ramp(now, start + 0.5, 0.15) })}>
            <path className="v-red" style={{ strokeWidth: 3 }} d={head} />
          </Part>
        </g>
      ))}
    </Vignette>
  );
}

/** Files wait for anyone on one cloud. On the other, a container starts when somebody calls. */
export function TwoClouds({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 164]} duration={3.2} again={again}>
      {[16, 8, 0].map((far, i) => (
        <Part
          key={far}
          pose={(now) => ({
            transform: shift(0, -20 * (1 - ramp(now, 0.2 + i * 0.15, 0.35))),
            opacity: ramp(now, 0.2 + i * 0.15, 0.2),
          })}
        >
          <rect className="v-ink v-fill-paper" x={18 + far} y={26 - far} width="72" height="86" />
        </Part>
      ))}
      <path className="v-ink" style={{ strokeWidth: 3 }} d="M30 48h40M30 62h48M30 76h28" />
      <text className="v-middle" x="60" y="136">
        {labels.files}
      </text>
      <text className="v-middle v-ink-text" x="60" y="156">
        AWS S3
      </text>
      <path className="v-dashed" d="M112 68H206" />
      <Part
        pose={(now) => ({
          transform: shift(-94 * (1 - ramp(now, 1, 0.7, easeInOut)), 0),
          opacity: ramp(now, 0.9, 0.1),
        })}
      >
        <circle className="v-fill-red" cx="206" cy="68" r="6" />
      </Part>
      <rect className="v-dashed" x="214" y="26" width="96" height="86" />
      <Part pose={(now) => ({ opacity: ramp(now, 1.7, 0.3) })}>
        <rect className="v-ink v-fill-paper" x="214" y="26" width="96" height="86" />
        <text className="v-middle v-red-text" x="262" y="74">
          {labels.running}
        </text>
      </Part>
      <text className="v-middle" x="262" y="136">
        {labels.container}
      </text>
      <text className="v-middle v-ink-text" x="262" y="156">
        Cloud Run
      </text>
    </Vignette>
  );
}

/** The app is turned off, and the code stays open. */
export function Result({ labels, again }: SceneProps) {
  return (
    <Vignette size={[360, 84]} duration={2.4} again={again}>
      <rect className="v-ink v-fill-paper" x="2" y="14" width="92" height="48" rx="24" />
      <Part className="v-passing" pose={(now) => ({ opacity: 1 - ramp(now, 0.8, 0.3) })}>
        <rect className="v-fill-red" x="2" y="14" width="92" height="48" rx="24" />
      </Part>
      <Part pose={(now) => ({ transform: shift(44 * (1 - ramp(now, 0.7, 0.45, easeInOut)), 0) })}>
        <circle className="v-ink v-fill-paper" cx="26" cy="38" r="17" />
      </Part>
      <Reveal from={150} to={352} drawn={(now) => ramp(now, 1.2, 0.8, easeInOut)}>
        <path
          className="v-ink"
          style={{ strokeWidth: 4 }}
          d="M170 22L152 38L170 54M200 22L218 38L200 54M192 16L178 60"
        />
        <text className="v-ink-text" x="236" y="43">
          {labels.openCode}
        </text>
      </Reveal>
    </Vignette>
  );
}
