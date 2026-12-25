import { useRef } from 'react';
import { at, Layer, useFrame } from '../../components/layer';
import { Pointer } from '../../components/pointer';
import { Piece, Screen } from '../../components/screen';
import type { DemoModule, ViewProps } from '../../components/view';
import { cameraPose, Window } from '../../components/window';
import states from '../../data/ockhamlink/states.generated.json';
import type { Layout } from '../../model/scene';
import { type Rect, statesOf } from '../../model/states';
import { easeInOut, easeOut, linear, ramp } from '../../model/timing';
import { APP } from '../../model/window';
import {
  appWindow,
  bladeAt,
  codeAt,
  halfway,
  MOMENT,
  PANEL,
  PAPER,
  PRESS,
  panelAt,
  paperMiddle,
  pointerAt,
  scenes,
  turned,
} from './score';
import './ockhamlink.css';

const { addresses, stateOf } = statesOf(
  states,
  import.meta.glob<string>('../../data/ockhamlink/*.avif', {
    eager: true,
    query: '?url&no-inline',
    import: 'default',
  }),
);
/** A state of the app, or the part of it that a press changed. */
const State = ({ name }: { name: string }) => <Screen {...stateOf(name)} />;
const SCREEN: Rect = [0, 0, APP.width, APP.height];
const PANEL_RECT: Rect = [PANEL.right, PANEL.top, PANEL.width, PANEL.height];

const ADDRESS = 'https://en.wikipedia.org/wiki/Occam%27s_razor';
/** The code that the app gives to its link number 1043, with the same library. */
const CODE = 'heUBvQ';
/** The address in pieces, which is how it falls when it is cut. */
const PIECES = ADDRESS.match(/.{1,5}/g) ?? [];

/** What is pasted appears at once, from the start of the field to its end. */
function Pasted({ state, press }: Readonly<{ state: string; press: number }>) {
  const [, , width] = stateOf(state).rect;
  return (
    <Layer
      className="demo-page"
      style={{ width: APP.width, height: APP.height }}
      show={[press]}
      pose={(now) => {
        const [x] = stateOf(state).rect;
        return { clipPath: `inset(0 ${APP.width - x - width * ramp(now, press, 0.3)}px 0 0)` };
      }}
    >
      <State name={state} />
    </Layer>
  );
}

/** The app: one side shortens, the other one opens, and a panel goes from one to the other. */
function App({ cover, original }: Readonly<{ cover: string; original: string }>) {
  return (
    <>
      <Layer show={[0, halfway(PRESS.turn)]}>
        <Screen src={cover} rect={SCREEN} />
        <Layer show={[PRESS.again, PRESS.shorten + 0.4]}>
          <State name="home" />
          <Pasted state="typed" press={PRESS.field} />
        </Layer>
      </Layer>
      <Layer show={[halfway(PRESS.turn), halfway(PRESS.return)]}>
        <State name="resolve" />
        <Pasted state="pasted" press={PRESS.code} />
        <Layer show={[MOMENT.revealed]}>
          <Screen src={original} rect={SCREEN} />
        </Layer>
      </Layer>
      <Layer show={[halfway(PRESS.return)]}>
        <Screen src={cover} rect={SCREEN} />
      </Layer>
      {[PRESS.turn, PRESS.return].map((press) => (
        <Layer
          key={press}
          show={[press, turned(press)]}
          pose={(now) => ({ transform: at(panelAt(now).x - PANEL.right, 0) })}
        >
          <Piece src={cover} size={APP} rect={PANEL_RECT} />
        </Layer>
      ))}
      <Layer
        className="ockham-whole"
        style={{ left: 880, top: 604 }}
        show={[MOMENT.revealed, PRESS.return]}
        pose={(now) => ({
          clipPath: `inset(-4px ${(1 - ramp(now, MOMENT.revealed + 0.15, 0.7, easeInOut)) * 100}% -4px 0)`,
        })}
      >
        <span>{ADDRESS}</span>
      </Layer>
    </>
  );
}

/** The counter of the links. One more, in one operation, and the number has a code. */
function Counter() {
  const digit = useRef<HTMLSpanElement>(null);
  useFrame((now) => {
    if (digit.current)
      digit.current.style.transform = `translateY(${-50 * ramp(now, MOMENT.counted, 0.35, easeInOut)}%)`;
  });
  return (
    <span className="ockham-counter">
      104
      <span className="ockham-digit">
        <span ref={digit}>
          <span>2</span>
          <span>3</span>
        </span>
      </span>
    </span>
  );
}

/**
 * The cut. The address lies on the paper, a counter gives a name to it, and the blade takes away everything else.
 * The real app does this in one instant, so this is what happens inside that instant.
 */
function Cut({ layout }: Readonly<{ layout: Layout }>) {
  const { letter, counter, reach } = PAPER[layout];
  const middle = (offset: number) => (now: number) => {
    const { x, y } = paperMiddle(layout, now);
    return { x, y: y + offset };
  };
  const [line, count] = [middle(0), middle(counter)];
  return (
    <Layer show={[MOMENT.laid - 0.1, MOMENT.placed + 0.7]}>
      <Layer
        className="demo-veil ockham-veil"
        style={{ width: scenes[layout].size.width, height: scenes[layout].size.height }}
        pose={(now) => ({
          opacity: ramp(now, MOMENT.laid - 0.1, 0.3) * (1 - ramp(now, MOMENT.placed + 0.2, 0.4)),
        })}
      />
      <Layer
        className="ockham-address"
        style={{ fontSize: letter }}
        pose={(now) => {
          const laid = ramp(now, MOMENT.laid, 0.6, easeOut);
          const { x, y } = line(now);
          return { transform: at(x, y + (1 - laid) * 60, 0.6 + laid * 0.4), opacity: laid };
        }}
      >
        <span>
          {PIECES.map((piece, i) => {
            const passed = MOMENT.cut + 0.7 * ((i + 0.5) / PIECES.length);
            return (
              <Falling key={piece} from={passed} turn={i % 2 ? 24 : -31} far={120 + ((i * 37) % 60)}>
                {piece}
              </Falling>
            );
          })}
        </span>
      </Layer>
      <Layer
        className="ockham-count"
        style={{ fontSize: letter * 1.3 }}
        pose={(now) => {
          const { x, y } = count(now);
          return {
            transform: at(x, y),
            opacity: ramp(now, MOMENT.laid + 0.6, 0.3) * (1 - ramp(now, MOMENT.cut + 0.4, 0.3)),
          };
        }}
      >
        <Counter />
      </Layer>
      <Layer
        className="ockham-blade"
        show={[MOMENT.cut - 0.05, MOMENT.cut + 0.8]}
        pose={(now) => {
          const { x, y } = line(now);
          const way = bladeAt(now);
          return {
            transform: `${at(x + (way * 2 - 1) * reach, y)} rotate(24deg)`,
            opacity: 1 - ramp(now, MOMENT.cut + 0.66, 0.12),
          };
        }}
      />
      <Layer
        className="ockham-code"
        style={{ fontSize: letter * 1.3 }}
        pose={(now) => {
          const { x, y, scale, opacity } = codeAt(layout, now);
          return { transform: at(x, y, scale), opacity };
        }}
      >
        <span>
          {[...CODE].map((letterOfCode, i) => (
            <Falling key={letterOfCode} arrives={MOMENT.named + i * 0.09}>
              {letterOfCode}
            </Falling>
          ))}
        </span>
      </Layer>
    </Layer>
  );
}

type FallingProps = {
  /** When it comes, from above. */
  arrives?: number;
  /** When it falls, and how. */
  from?: number;
  turn?: number;
  far?: number;
  children: string;
};

/** Some letters that come or go by themselves. */
function Falling({ arrives, from, turn = 0, far = 0, children }: Readonly<FallingProps>) {
  const element = useRef<HTMLSpanElement>(null);
  useFrame((now) => {
    if (!element.current) return;
    const here = arrives === undefined ? 1 : ramp(now, arrives, 0.25);
    // The fall is slow at first, as anything that is let go.
    const gone = from === undefined ? 0 : ramp(now, from, 0.7, linear) ** 2;
    element.current.style.transform = `translateY(${(here - 1) * 16 + gone * far}px) rotate(${gone * turn}deg)`;
    element.current.style.opacity = `${here * (1 - gone)}`;
  });
  return (
    <span ref={element} className="ockham-piece">
      {children}
    </span>
  );
}

/** OckhamLink is a cut: what is not needed falls, and what is left finds its place. */
function View({ layout, covers }: Readonly<ViewProps>) {
  const [cover = '', original = ''] = covers.map(({ src }) => src);
  return (
    <>
      <div className="demo-paper" />
      <Window layout={layout} frame={appWindow}>
        <Layer pose={cameraPose(appWindow, layout)}>
          <App cover={cover} original={original} />
        </Layer>
        <Cut layout={layout} />
      </Window>
      {/* The paper is over the app during the cut, and there is nothing to point at. */}
      <Layer pose={(now) => ({ opacity: now > MOMENT.laid && now < MOMENT.placed + 0.4 ? 0 : 1 })}>
        <Pointer place={(now) => pointerAt(layout, now)} presses={Object.values(PRESS)} />
      </Layer>
    </>
  );
}

/** What the player loads from this folder. */
export const demo: DemoModule = {
  scenes,
  names: { steps: ['paste', 'cut', 'link', 'check'], presses: Object.keys(PRESS) },
  kind: 'cut',
  images: addresses,
  View,
};
