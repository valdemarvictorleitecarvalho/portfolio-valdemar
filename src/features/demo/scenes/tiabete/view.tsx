import { type ReactNode, useRef } from 'react';
import { at, boxed, Layer, useFrame } from '../../components/layer';
import { Pointer } from '../../components/pointer';
import { Screen } from '../../components/screen';
import type { DemoModule, ViewProps } from '../../components/view';
import states from '../../data/tiabete/states.generated.json';
import type { Layout } from '../../model/scene';
import { type Rect, statesOf } from '../../model/states';
import { easeInOut, easeSoft, linear, ramp } from '../../model/timing';
import {
  APP,
  coverPose,
  DAY,
  FOOD_SIZE,
  FOODS,
  foodAt,
  foodStart,
  glucose,
  LEAVE,
  levelOf,
  PRESS,
  passedAt,
  penAt,
  phonePose,
  pointerAt,
  roof,
  SIZE,
  scenes,
  timeCurve,
} from './score';
import './tiabete.css';

const { addresses, stateOf } = statesOf(
  states,
  import.meta.glob<string>('../../data/tiabete/*.avif', {
    eager: true,
    query: '?url&no-inline',
    import: 'default',
  }),
);
const SCREEN: Rect = [0, 0, APP.width, APP.height];
const presses = Object.values(PRESS);

/** A state of the app, or the part of it that a press changed. */
const State = ({ name }: { name: string }) => <Screen {...stateOf(name)} />;

/** An app with its middle in the middle of the stage, which is how `phoneStyle` measures its place. */
const centred = (layout: Layout) => ({
  ...APP,
  left: (SIZE[layout].width - APP.width) / 2,
  top: (SIZE[layout].height - APP.height) / 2,
});

/** The line of the day as a path, with one point for each few pixels. */
const pathOf = (layout: Layout) => {
  const pointAt = (minute: number) => `${minute} ${levelOf(layout, glucose(minute)).toFixed(1)}`;
  return `M${Array.from({ length: DAY.length / 6 + 1 }, (_, i) => pointAt(i * 6)).join('L')}`;
};

/** The day of the person, behind the phone. The pen draws it, and it only goes on when something happens. */
function Day({ layout }: Readonly<{ layout: Layout }>) {
  const line = useRef<SVGSVGElement>(null);
  const value = useRef<HTMLSpanElement>(null);
  const { height } = SIZE[layout];
  const low = levelOf(layout, 70);
  useFrame((now) => {
    const x = penAt(now);
    if (line.current) line.current.style.clipPath = `inset(0 ${DAY.length - Math.max(0, x)}px 0 0)`;
    if (value.current) value.current.textContent = `${Math.round(glucose(x))}`;
  });
  const pen = (now: number) => {
    const x = penAt(now);
    return { x, y: levelOf(layout, glucose(x)) };
  };
  return (
    <Layer
      pose={(now) => ({
        transform: at(-passedAt[layout](now), 0),
        opacity: ramp(now, 0.8, 0.4, easeSoft) * (1 - ramp(now, LEAVE + 0.7, 0.5, easeSoft)),
      })}
    >
      <svg className="day-goals" width={DAY.length} height={height} aria-hidden="true">
        {DAY.goals.map((goal) => (
          <path key={goal} d={`M0 ${levelOf(layout, goal)}H${DAY.length}`} />
        ))}
        {DAY.hours.map(({ x, label }) => (
          <g key={label}>
            <path className="day-hour" d={`M${x} ${low - 8}v16`} />
            <text x={x + 10} y={layout === 'wide' ? low + 26 : low - 4}>
              {label}
            </text>
          </g>
        ))}
      </svg>
      <svg ref={line} className="day-line" width={DAY.length} height={height} aria-hidden="true">
        <path d={pathOf(layout)} />
      </svg>
      <Layer className="day-pen" pose={(now) => ({ transform: at(pen(now).x, pen(now).y) })} />
      <Layer
        pose={(now) => {
          const { x, y } = pen(now);
          const first = ramp(now, 1.1, 0.3) * (1 - ramp(now, 2.5, 0.3));
          const later = ramp(now, PRESS.register + 0.7, 0.3) * (1 - ramp(now, 12.4, 0.3));
          return { transform: at(x, y), opacity: Math.max(first, later) };
        }}
      >
        <span ref={value} className="day-value" />
      </Layer>
    </Layer>
  );
}

/** A page of the app. It comes in from the side, as when a person goes to it. */
function Page({ show, children }: Readonly<{ show: readonly [number, number?]; children: ReactNode }>) {
  return (
    <Layer
      className="demo-page"
      style={APP}
      show={show}
      pose={(now) => ({ transform: at((1 - ramp(now, show[0], 0.42)) * APP.width, 0) })}
    >
      {children}
    </Layer>
  );
}

/** A stroke of the pen under a number that has just changed. */
function Stroke({
  rect,
  show,
  stays = false,
}: Readonly<{
  rect: Rect;
  show: readonly [number, number];
  stays?: boolean;
}>) {
  return (
    <Layer
      className="demo-stroke"
      style={boxed(rect)}
      show={show}
      pose={(now) => ({
        transform: `scaleX(${ramp(now, show[0] + 0.08, 0.35, easeInOut)})`,
        opacity: stays ? 1 : 1 - ramp(now, show[0] + 0.95, 0.25),
      })}
    />
  );
}

/** Lunch: each press adds its part over what was already on the list. */
function Meal() {
  return (
    <Page show={[PRESS.meal + 0.03, PRESS.register + 0.75]}>
      <State name="foods" />
      {(['rice', 'chicken', 'portion'] as const).map((name) => (
        <Layer key={name} show={[PRESS[name]]}>
          <State name={name} />
        </Layer>
      ))}
      <Stroke rect={[22, 503, 346, 3.5]} show={[PRESS.rice, PRESS.chicken]} />
      <Stroke rect={[22, 612, 346, 3.5]} show={[PRESS.chicken, PRESS.portion]} />
      <Stroke rect={[22, 612, 346, 3.5]} show={[PRESS.portion, PRESS.register]} stays />
    </Page>
  );
}

/** Letters of the question, and the space they take in the field of the app. */
const QUESTION = { letters: 35, left: 24, width: 262, bottom: 692 };
/** The answer arrives in parts, as it does in the app. */
const ANSWER = ['asked', 'answer1', 'answer2', 'answer3', 'answer4', 'answer5'];

/** The question is typed letter by letter, and the answer explains without a diagnosis. */
function Assistant() {
  const { src, rect } = stateOf('question');
  const [left, top, width, height] = rect;
  return (
    <Page show={[PRESS.assistant + 0.03]}>
      <State name="assistant" />
      <Layer
        className="demo-page"
        style={boxed([left, top, width, height])}
        show={[PRESS.assistant + 0.7]}
        pose={(now) => {
          const typed = Math.floor(ramp(now, PRESS.assistant + 0.75, 0.95, linear) * QUESTION.letters);
          if (typed === QUESTION.letters) return {};
          const end = QUESTION.left + (typed / QUESTION.letters) * QUESTION.width;
          const right = Math.min(width, Math.max(0, left + width - end));
          return { clipPath: `inset(0 ${right}px ${top + height - QUESTION.bottom}px 0)` };
        }}
      >
        <Screen src={src} rect={[0, 0, width, height]} />
      </Layer>
      {ANSWER.map((name, i) => (
        <Layer key={name} show={[PRESS.send + 0.02 + i * 0.36]}>
          <State name={name} />
        </Layer>
      ))}
      <Layer
        className="demo-stroke"
        style={boxed([143, 263, 140, 3.5])}
        pose={(now) => ({
          transform: `scaleX(${ramp(now, PRESS.send + 1.2, 0.45, easeInOut)})`,
          opacity: 1 - ramp(now, LEAVE - 0.2, 0.25),
        })}
      />
    </Page>
  );
}

/** When each phone of the cover is on the stage, apart from the one in use. */
const COVERS: { i: number; show: [number, number?][] }[] = [
  { i: 0, show: [[LEAVE]] },
  { i: 1, show: [[0, 1.6], [LEAVE]] },
  { i: 2, show: [[0, 1.6]] },
  { i: 3, show: [[0, 1.6], [LEAVE]] },
];

/** TiaBete is one day in one line. The pen never lifts from it, and everything moves along a soft curve. */
function View({ layout, covers }: Readonly<ViewProps>) {
  const box = centred(layout);
  return (
    <>
      <Layer
        className="demo-paper"
        pose={(now) => ({
          opacity: ramp(now, 0.6, 0.5, easeSoft) * (1 - ramp(now, LEAVE + 0.7, 0.5, easeSoft)),
        })}
      />
      <Day layout={layout} />
      {COVERS.flatMap(({ i, show }) =>
        show.map((range) => (
          <Layer
            key={`${i} ${range[0]}`}
            className="phone"
            style={box}
            show={range}
            pose={(now) => coverPose(layout, i, now)}
          >
            <Screen src={covers[i]?.src ?? ''} rect={SCREEN} />
          </Layer>
        )),
      )}
      <Layer
        className="demo-window"
        pose={(now) => {
          const top = roof(layout, now);
          return { clipPath: top ? `inset(${top}px 0 0 0)` : undefined };
        }}
      >
        <Layer className="phone" style={box} pose={(now) => phonePose(layout, now)}>
          <div className="phone-glass" style={APP}>
            <Layer show={[0, PRESS.meal + 0.45]}>
              <Screen src={covers[0]?.src ?? ''} rect={SCREEN} />
            </Layer>
            <Meal />
            <Page show={[PRESS.register + 0.3, PRESS.assistant + 0.45]}>
              <State name="records" />
            </Page>
            <Assistant />
          </div>
        </Layer>
      </Layer>
      {layout === 'tall' && (
        <Layer
          className="demo-edge"
          style={{ width: SIZE.tall.width, height: 1 }}
          pose={(now) => ({ transform: at(0, roof(layout, now)), opacity: roof(layout, now) > 1 ? 1 : 0 })}
        />
      )}
      {FOODS.map((food) => (
        <Layer
          key={food.name}
          className="food"
          show={[foodStart(food.late), 15]}
          style={{ width: FOOD_SIZE[layout], height: FOOD_SIZE[layout] }}
          pose={(now) => {
            const { x, y, turn, scale } = foodAt(layout, food, now);
            const half = FOOD_SIZE[layout] / 2;
            return {
              transform: `translate(${x - half}px, ${y - half}px) rotate(${turn}deg) scale(${scale})`,
            };
          }}
        >
          <img className="food-photo" src={stateOf(food.name).src} alt="" draggable={false} />
        </Layer>
      ))}
      <Layer show={[3.2, 16.3]}>
        <Pointer place={(now) => pointerAt(layout, now)} presses={presses} finger />
      </Layer>
    </>
  );
}

/** What the player loads from this folder. */
export const demo: DemoModule = {
  scenes,
  names: { steps: ['glucose', 'meal', 'day', 'question'], presses: Object.keys(PRESS) },
  kind: 'pen',
  curve: timeCurve,
  images: addresses,
  View,
};
