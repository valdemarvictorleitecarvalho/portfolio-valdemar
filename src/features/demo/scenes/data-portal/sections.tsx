import { grow, Part, Reveal, shift, Vignette } from '../../components/vignette';
import { easeInOut, linear, ramp } from '../../model/timing';

export type Label = 'person' | 'group' | 'tables' | 'waiting' | 'screen' | 'minutes' | 'users' | 'groups';
type SceneProps = { labels: Record<Label, string>; again: string };

/** Things that were in many places: where each one starts, from its place in the portal. */
const THINGS = Array.from({ length: 18 }, (_, i) => ({
  x: 128 + (i % 6) * 18,
  y: 42 + Math.floor(i / 6) * 18,
  away: { x: ((i * 67) % 320) - 128 - (i % 6) * 18 + 10, y: ((i * 41) % 118) - 38 - Math.floor(i / 6) * 18 },
}));

/** Tables and tools were everywhere. They come together, in one place with an entrance. */
export function Problem({ again }: SceneProps) {
  return (
    <Vignette size={[360, 122]} duration={3.2} again={again}>
      <Part pose={(now) => ({ opacity: ramp(now, 1.5, 0.4) })}>
        <rect className="v-ink v-fill-paper" x="112" y="22" width="136" height="88" />
      </Part>
      {THINGS.map(({ x, y, away }, i) => (
        <Part
          key={`${x} ${y}`}
          pose={(now) => {
            const apart = 1 - ramp(now, 0.6 + i * 0.03, 0.9, easeInOut);
            return { transform: shift(away.x * apart, away.y * apart) };
          }}
        >
          <rect
            className={i === 8 ? 'v-fill-red' : 'v-ink v-fill-paper'}
            x={x}
            y={y}
            width="12"
            height="12"
          />
        </Part>
      ))}
      <Reveal from={2} to={112} drawn={(now) => ramp(now, 2.2, 0.6, easeInOut)}>
        <path className="v-red" style={{ strokeWidth: 3 }} d="M2 118H60Q72 118 72 106V78Q72 66 84 66H110" />
      </Reveal>
    </Vignette>
  );
}

const PEOPLE = [28, 76, 124];

/** Three people reach three tables through one group. The direct way exists, and is the exception. */
export function Group({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 184]} duration={3.2} again={again}>
      {PEOPLE.map((y, i) => (
        <g key={y}>
          <Reveal from={36} to={132} drawn={(now) => ramp(now, 0.4 + i * 0.2, 0.5, easeInOut)}>
            <path
              className="v-red"
              style={{ strokeWidth: 3 }}
              d={`M36 ${y}H${70}L84 ${76 + (y - 76) * 0.3}H128`}
            />
          </Reveal>
          <Reveal from={192} to={286} drawn={(now) => ramp(now, 1.3 + i * 0.2, 0.5, easeInOut)}>
            <path
              className="v-red"
              style={{ strokeWidth: 3 }}
              d={`M192 ${76 + (y - 76) * 0.3}H236L250 ${y}H284`}
            />
          </Reveal>
          <circle className="v-ink v-fill-paper" cx="22" cy={y} r="13" />
          <rect className="v-ink v-fill-paper" x="286" y={y - 12} width="32" height="24" />
          <path className="v-ink" d={`M286 ${y - 4}h32`} />
        </g>
      ))}
      <Part pose={(now) => ({ transform: grow(160, 76, 0.86 + 0.14 * ramp(now, 1, 0.35)) })}>
        <circle className="v-ink v-fill-paper" cx="160" cy="76" r="33" />
      </Part>
      <text className="v-middle v-ink-text" x="160" y="81">
        {labels.group}
      </text>
      <Reveal from={22} to={302} drawn={(now) => ramp(now, 2.3, 0.7, easeInOut)}>
        <path className="v-dashed" d="M22 138V142Q22 152 32 152H292Q302 152 302 142V138" />
      </Reveal>
      <text x="0" y="178">
        {labels.person}
      </text>
      <text className="v-end" x="320" y="178">
        {labels.tables}
      </text>
    </Vignette>
  );
}

/** What arrives in pieces: a line that is whole, two halves of a link, and another line. */
const ARRIVALS = [
  { y: 40, x: 196, width: 104, at: 0.3, shown: 0.7 },
  { y: 62, x: 196, width: 40, at: 0.8, shown: 2.1, link: true },
  { y: 62, x: 238, width: 46, at: 1.7, shown: 2.1, link: true },
  { y: 84, x: 196, width: 84, at: 2.4, shown: 2.8 },
];

/** A piece that would cut a link in half waits for the other half, and only then is it on the screen. */
export function Whole({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 148]} duration={3.5} again={again}>
      <rect className="v-dashed" x="1" y="16" width="120" height="96" />
      <rect className="v-ink v-fill-paper" x="180" y="16" width="138" height="96" />
      <path className="v-ink" d="M130 64h36M158 56l8 8l-8 8" />
      {ARRIVALS.map(({ x, y, width, at, shown, link }) => (
        <Part
          key={`${x} ${y}`}
          pose={(now) => {
            const go = ramp(now, shown, 0.4, easeInOut);
            return { transform: shift(-178 * (1 - go), 0), opacity: ramp(now, at, 0.15) };
          }}
        >
          <path className={link ? 'v-red' : 'v-ink'} style={{ strokeWidth: 8 }} d={`M${x} ${y}h${width}`} />
        </Part>
      ))}
      <text className="v-middle" x="61" y="138">
        {labels.waiting}
      </text>
      <text className="v-middle" x="249" y="138">
        {labels.screen}
      </text>
    </Vignette>
  );
}

/** The next page is there before anyone asks for it, and each page is good for twenty minutes. */
export function TwentyMinutes({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 172]} duration={3.4} again={again}>
      {[0, 1, 2].map((page) => {
        const x = 8 + page * 108;
        return (
          <g key={page}>
            <rect className="v-dashed" x={x} y="4" width="86" height="100" />
            <Part
              pose={(now) => ({
                opacity: page === 2 ? ramp(now, 2, 0.35) : page === 1 ? ramp(now, 0.7, 0.35) : 1,
              })}
            >
              <rect className="v-ink v-fill-paper" x={x} y="4" width="86" height="100" />
              <path
                className="v-ink"
                d={`M${x + 12} 24h62M${x + 12} 42h50M${x + 12} 60h58M${x + 12} 78h38`}
              />
            </Part>
          </g>
        );
      })}
      <Part pose={(now) => ({ transform: shift(-108 * (1 - ramp(now, 1.4, 0.5, easeInOut)), 0) })}>
        <rect className="v-red" style={{ strokeWidth: 3 }} x="112" y="0" width="94" height="108" rx="8" />
      </Part>
      <path className="v-dashed" d="M8 134H310" />
      <Part pose={(now) => ({ transform: grow(8, 134, ramp(now, 0.3, 2.8, linear), 1) })}>
        <path className="v-red" style={{ strokeWidth: 3 }} d="M8 134H310" />
      </Part>
      <path className="v-ink" d="M8 127v14M310 127v14" />
      <text x="8" y="164">
        0
      </text>
      <text className="v-end" x="312" y="164">
        {labels.minutes}
      </text>
    </Vignette>
  );
}

/** Dots as the round ends of lines with no length, so a thousand of them are one path. */
const dots = (count: number, columns: number, left: number, gap: number) =>
  Array.from(
    { length: count },
    (_, i) =>
      `M${(left + (i % columns) * gap).toFixed(1)} ${(4 + Math.floor(i / columns) * gap).toFixed(1)}h0`,
  ).join('');
const USERS = dots(1109, 64, 3, 4.6);
const GROUPS = dots(250, 25, 326, 5.2);

/** One dot for each person who uses the portal, and one for each group that gives them access. */
export function Result({ labels, again }: SceneProps) {
  return (
    <Vignette size={[456, 122]} duration={3} again={again}>
      <Reveal from={0} to={296} drawn={(now) => ramp(now, 0.2, 1.4, easeInOut)}>
        <path className="v-dots v-ink" style={{ strokeWidth: 2.6 }} d={USERS} />
      </Reveal>
      <Reveal from={322} to={456} drawn={(now) => ramp(now, 1.6, 0.9, easeInOut)}>
        <path className="v-dots v-red" style={{ strokeWidth: 3.2 }} d={GROUPS} />
      </Reveal>
      <text x="1" y="112">
        {labels.users}
      </text>
      <Part pose={(now) => ({ opacity: ramp(now, 1.6, 0.4) })}>
        <text x="324" y="112">
          {labels.groups}
        </text>
      </Part>
    </Vignette>
  );
}
