import { grow, Part, Reveal, shift, Vignette } from '../../components/vignette';
import { smoothCurve } from '../../model/curve';
import { easeInOut, easeSoft, linear, ramp } from '../../model/timing';

export type Label =
  | 'glucose'
  | 'meal'
  | 'insulin'
  | 'unit'
  | 'doctor'
  | 'noSignal'
  | 'lastReading'
  | 'pantry'
  | 'database'
  | 'app'
  | 'projects'
  | 'chosen'
  | 'users';
type SceneProps = { labels: Record<Label, string>; again: string };

/** Part of a curve as a path. */
const pathOf = (curve: (x: number) => number, from: number, to: number) => {
  const points = Array.from({ length: Math.round((to - from) / 4) + 1 }, (_, i) => {
    const x = Math.min(to, from + i * 4);
    return `${x} ${curve(x).toFixed(1)}`;
  });
  return `M${points.join('L')}`;
};

const day = smoothCurve([
  [0, 112],
  [66, 62],
  [180, 104],
  [292, 54],
  [352, 78],
]);
/** Three things that a person does apart from each other: which part of the line each one is, and where it starts. */
const TASKS = [
  { name: 'glucose', x: 66, from: 8, to: 118, away: { x: 6, y: 34, turn: 9 } },
  { name: 'meal', x: 180, from: 126, to: 234, away: { x: -10, y: -56, turn: -7 } },
  { name: 'insulin', x: 292, from: 242, to: 346, away: { x: -14, y: 50, turn: 6 } },
] as const;

/** Three loose tasks come together, and the pen makes one line of them. */
export function Problem({ labels, again }: SceneProps) {
  const drawn = (now: number) => ramp(now, 1.7, 1.7, easeSoft);
  return (
    <Vignette size={[360, 150]} duration={3.7} again={again}>
      {TASKS.map(({ name, x, from, to, away }, i) => (
        <Part
          key={name}
          pose={(now) => {
            const apart = 1 - ramp(now, 0.6 + i * 0.12, 1, easeSoft);
            return { transform: shift(away.x * apart, away.y * apart, away.turn * apart) };
          }}
        >
          <path className="v-ink v-dashed" d={pathOf(day, from, to)} />
          <text className="v-middle" x={x} y={day(x) - 18}>
            {labels[name]}
          </text>
        </Part>
      ))}
      <Reveal from={0} to={352} drawn={drawn}>
        <path className="v-red v-thick" d={pathOf(day, 0, 352)} />
      </Reveal>
      {TASKS.map(({ name, x }) => (
        <Part
          key={name}
          pose={(now) => ({
            transform: grow(x, day(x), drawn(now) * 352 > x ? ramp(drawn(now) * 352, x, 40) : 0),
          })}
        >
          <circle className="v-fill-ink" cx={x} cy={day(x)} r="7" />
        </Part>
      ))}
      <Part
        pose={(now) => {
          const x = drawn(now) * 352;
          return { transform: shift(x - 352, day(x) - day(352)), opacity: ramp(now, 1.6, 0.15) };
        }}
      >
        <circle className="v-fill-red" cx="352" cy={day(352)} r="7" />
      </Part>
    </Vignette>
  );
}

/** Handwriting without letters, because the app has no number to show here: only the person has it. */
const WRITING =
  'M158 72C166 42 176 42 174 62S184 84 194 60S208 44 210 64S224 82 234 60S248 50 254 66S262 74 270 64';

/** The app waits for as long as it takes. The number comes from the doctor, and the person writes it. */
export function Doctor({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 128]} duration={3.8} again={again}>
      <rect className="v-ink v-fill-paper" x="1" y="24" width="318" height="76" rx="8" />
      <text x="18" y="67">
        {labels.unit}
      </text>
      <text className="v-end" x="302" y="67">
        g
      </text>
      <Part
        className="v-passing"
        pose={(now) => ({ opacity: now < 1.7 && Math.floor(now / 0.42) % 2 === 0 ? 1 : 0 })}
      >
        <path className="v-ink" d="M158 46v32" />
      </Part>
      <Reveal from={156} to={270} drawn={(now) => ramp(now, 1.8, 1.4, easeSoft)}>
        <path className="v-red v-thick" d={WRITING} />
      </Reveal>
      <Part pose={(now) => ({ opacity: ramp(now, 3.1, 0.4) })}>
        <text className="v-end" x="319" y="122">
          {labels.doctor}
        </text>
      </Part>
    </Vignette>
  );
}

const reading = smoothCurve([
  [0, 92],
  [56, 58],
  [128, 74],
  [212, 74],
  [262, 44],
  [320, 62],
]);

/** The sensor stops answering. The line goes on from the last reading, and nobody sees an error. */
export function LastReading({ labels, again }: SceneProps) {
  return (
    <Vignette size={[320, 128]} duration={3.8} again={again}>
      <Reveal from={0} to={128} drawn={(now) => ramp(now, 0.2, 1.1, easeSoft)}>
        <path className="v-red v-thick" d={pathOf(reading, 0, 128)} />
      </Reveal>
      <Part pose={(now) => ({ transform: grow(128, 74, ramp(now, 1.2, 0.3)) })}>
        <circle className="v-fill-red" cx="128" cy="74" r="8" />
      </Part>
      <Part pose={(now) => ({ opacity: ramp(now, 1.4, 0.3) })}>
        <text className="v-middle" x="170" y="56">
          {labels.noSignal}
        </text>
      </Part>
      <Reveal from={138} to={208} drawn={(now) => ramp(now, 1.9, 0.7, easeSoft)}>
        <path className="v-red v-dashed" style={{ strokeWidth: 3 }} d="M142 74H208" />
      </Reveal>
      <Part pose={(now) => ({ opacity: ramp(now, 2, 0.3) })}>
        <text className="v-middle" x="128" y="108">
          {labels.lastReading}
        </text>
      </Part>
      <Reveal from={212} to={320} drawn={(now) => ramp(now, 2.7, 0.9, easeSoft)}>
        <path className="v-red v-thick" d={pathOf(reading, 214, 316)} />
      </Reveal>
    </Vignette>
  );
}

const RECIPES = Array.from({ length: 12 }, (_, i) => ({
  x: 124 + (i % 3) * 22,
  y: 56 + Math.floor(i / 3) * 18,
}));
/** The recipes that use what is in the pantry, and their place in the app. */
const MATCHES = [1, 6, 11].map((recipe, i) => ({ recipe, x: 270, y: 34 + i * 34 }));
const CARD = { width: 48, height: 26 };

/** What is in the pantry goes to the database. It compares, and only the recipes that match reach the phone. */
export function Pantry({ labels, again }: SceneProps) {
  return (
    <Vignette size={[340, 176]} duration={3.7} again={again}>
      {[40, 80, 120].map((y, i) => (
        <g key={y}>
          <circle className="v-ink" cx="22" cy={y} r="11" />
          <Reveal from={36} to={104} drawn={(now) => ramp(now, 0.3 + i * 0.15, 0.6, easeSoft)}>
            <path className="v-ink v-dashed" d={`M38 ${y}C74 ${y} 70 80 104 80`} />
          </Reveal>
        </g>
      ))}
      <path
        className="v-ink v-fill-paper"
        d="M108 32V136C108 144 128 150 154 150S200 144 200 136V32C200 24 180 18 154 18S108 24 108 32ZM108 32C108 40 128 46 154 46S200 40 200 32"
      />
      {RECIPES.map(({ x, y }) => (
        <rect key={`${x} ${y}`} x={x} y={y} width="16" height="11" />
      ))}
      <rect className="v-ink v-fill-paper" x="258" y="14" width="72" height="132" rx="9" />
      {MATCHES.map(({ recipe, x, y }, i) => {
        const from = RECIPES[recipe] ?? { x: 0, y: 0 };
        return (
          <g key={recipe}>
            <Part pose={(now) => ({ opacity: ramp(now, 1.2 + i * 0.12, 0.2) })}>
              <rect className="v-fill-red" x={from.x} y={from.y} width="16" height="11" />
            </Part>
            <Part
              pose={(now) => {
                const done = ramp(now, 1.8 + i * 0.25, 1, easeSoft);
                const scale = 0.34 + 0.66 * done;
                const arc = Math.sin(Math.PI * done) * -14;
                return {
                  transform: `translate(${(from.x - x) * (1 - done)}px, ${(from.y - y) * (1 - done) + arc}px) ${grow(x, y, scale)}`,
                  opacity: ramp(now, 1.8 + i * 0.25, 0.1),
                };
              }}
            >
              <rect className="v-red v-fill-paper" x={x} y={y} {...CARD} />
              <path className="v-red" d={`M${x + 8} ${y + 10}h20M${x + 8} ${y + 17}h30`} />
            </Part>
          </g>
        );
      })}
      <text className="v-middle" x="30" y="172">
        {labels.pantry}
      </text>
      <text className="v-middle" x="154" y="172">
        {labels.database}
      </text>
      <text className="v-middle" x="294" y="172">
        {labels.app}
      </text>
    </Vignette>
  );
}

/** Dots as the round ends of lines with no length, so hundreds of them are one path. */
const dots = (list: readonly number[], columns: number, left: number) =>
  list.map((i) => `M${left + (i % columns) * 8} ${5 + Math.floor(i / columns) * 8}h0`).join('');
const upTo = (count: number) => Array.from({ length: count }, (_, i) => i);
const [PROJECTS, CHOSEN, PEOPLE] = [447, 102, 143];
const COLUMNS = 32;
/** TiaBete, somewhere among the others. */
const OURS = 5 * COLUMNS + 17;
const TEAM = { x: 5 + (OURS % COLUMNS) * 8, y: 5 + Math.floor(OURS / COLUMNS) * 8 };
const ALL = dots(upTo(PROJECTS), COLUMNS, 5);
/** Spread without a visible order. 101 shares no divisor with 447, so exactly 102 dots pass, and ours is the first. */
const SEMIFINALISTS = dots(
  upTo(PROJECTS).filter((i) => ((i - OURS + PROJECTS) * 101) % PROJECTS < CHOSEN),
  COLUMNS,
  5,
);
const USERS = dots(upTo(PEOPLE), 13, 320);

/** One dot for each project and for each person who tested the app. Some projects are chosen, and the pen finds one. */
export function Result({ labels, again }: SceneProps) {
  return (
    <Vignette size={[424, 142]} duration={3.8} again={again}>
      <Reveal from={0} to={262} drawn={(now) => ramp(now, 0.2, 0.9, easeInOut)}>
        <path className="v-dots" d={ALL} />
      </Reveal>
      <Part pose={(now) => ({ opacity: ramp(now, 1.1, 0.4) })}>
        <path className="v-dots v-ink" d={SEMIFINALISTS} />
      </Part>
      <Part pose={(now) => ({ transform: grow(TEAM.x, TEAM.y, ramp(now, 1.6, 0.3)) })}>
        <circle className="v-fill-red" cx={TEAM.x} cy={TEAM.y} r="4" />
      </Part>
      <Reveal from={TEAM.x - 14} to={TEAM.x + 14} drawn={(now) => ramp(now, 1.8, 0.5, linear)}>
        <path
          className="v-red"
          style={{ strokeWidth: 3, strokeLinecap: 'round' }}
          d={`M${TEAM.x - 6} ${TEAM.y - 11}c12 -4 19 5 17 12s-14 14 -22 9s-8 -17 1 -21s13 -1 15 1`}
        />
      </Reveal>
      <Reveal from={314} to={420} drawn={(now) => ramp(now, 2.3, 1, easeInOut)}>
        <path className="v-dots v-ink" d={USERS} />
      </Reveal>
      <text x="1" y="134">
        <tspan className="v-ink-text">{PROJECTS}</tspan> {labels.projects}{' '}
        <tspan className="v-ink-text">{CHOSEN}</tspan> {labels.chosen}
      </text>
      <Part pose={(now) => ({ opacity: ramp(now, 2.3, 0.4) })}>
        <text x="316" y="134">
          <tspan className="v-ink-text">{PEOPLE}</tspan> {labels.users}
        </text>
      </Part>
    </Vignette>
  );
}
