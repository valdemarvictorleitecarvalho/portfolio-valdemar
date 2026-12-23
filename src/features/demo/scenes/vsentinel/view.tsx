import { useRef } from 'react';
import { at, boxed, Layer, useFrame } from '../../components/layer';
import { Pointer } from '../../components/pointer';
import { Piece, Screen } from '../../components/screen';
import type { DemoModule, ViewProps } from '../../components/view';
import states from '../../data/vsentinel/states.generated.json';
import type { Layout } from '../../model/scene';
import type { Rect, States } from '../../model/states';
import { easeInOut, linear, ramp } from '../../model/timing';
import { APP, frameAt, lensAt, MOMENT, PRESS, pointerAt, scenes, scrolled } from './score';

const { images } = states as unknown as States;
const addresses = import.meta.glob<string>('../../data/vsentinel/*.avif', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});
const addressOf = (state: string) => addresses[`../../data/vsentinel/${state}.avif`] ?? '';
const presses = Object.values(PRESS);

/** A state of the app, or the part of it that a press changed. */
const State = ({ name }: { name: string }) => (
  <Screen src={addressOf(name)} rect={images[name] ?? [0, 0, 0, 0]} />
);

/** From the empty test to the button that runs it. Each press adds its part over what was already there. */
function Test() {
  return (
    <Layer show={[PRESS.newTest, MOMENT.answer]}>
      <State name="choose" />
      {(
        [
          ['repository', PRESS.repository],
          ['first', PRESS.first],
          ['second', PRESS.second],
          ['third', PRESS.third],
          ['ready', MOMENT.hover],
        ] as const
      ).map(([name, from]) => (
        <Layer key={name} show={[from]}>
          <State name={name} />
        </Layer>
      ))}
    </Layer>
  );
}

/** The lines of the comment, as covers that leave one after the other while the answer arrives. */
const LINES: Rect[] = [0, 1, 2].map((i) => [303, 502 + i * 24, 524, 24.5]);

/** The answer of a tool. The header and the menu stay in place, and the rest scrolls under them. */
function Answer() {
  const whole = { width: images.answer?.[2] ?? 0, height: images.answer?.[3] ?? 0 };
  return (
    <>
      <div className="demo-page" style={APP}>
        <Layer pose={(now) => ({ transform: at(0, -scrolled(now)) })}>
          <State name="answer" />
          <Layer show={[PRESS.logic]}>
            <State name="logic" />
          </Layer>
          <Layer show={[PRESS.resource]}>
            <State name="resource" />
          </Layer>
          <Layer
            className="demo-blank"
            style={boxed([296, 444, 536, 58])}
            pose={(now) => ({ opacity: 1 - ramp(now, 9.75, 0.3) })}
          />
          {LINES.map((line, i) => (
            <Layer
              key={line[1]}
              className="demo-blank"
              style={{ ...boxed(line), transformOrigin: 'right' }}
              pose={(now) => ({ transform: `scaleX(${1 - ramp(now, 10 + i * 0.32, 0.36, linear)})` })}
            />
          ))}
          <Layer
            className="demo-stroke"
            style={boxed([655, 219, 180, 3])}
            pose={(now) => ({
              transform: `scaleX(${ramp(now, 11, 0.45, easeInOut)})`,
              opacity: 1 - ramp(now, MOMENT.scroll, 0.3),
            })}
          />
        </Layer>
      </div>
      <Piece src={addressOf('answer')} size={whole} rect={[0, 0, APP.width, 57]} />
      <Piece src={addressOf('answer')} size={whole} rect={[0, 0, 160, APP.height]} />
    </>
  );
}

/** The bars of both charts in the picture of the comparison: left, top and width. All of them stand on one line. */
const BARS = [
  [351, 517, 44.5],
  [417, 517, 44],
  [482.5, 527.5, 44],
  [548.5, 544, 43.5],
  [614, 549.5, 44],
  [789, 544, 45],
  [856, 586.5, 45],
  [923, 606, 45],
  [990, 629, 44.5],
  [1056.5, 656, 45],
] as const;
const GROUND = 788.5;

/** The comparison. Every bar rises at the same time, so no tool is shown winning. */
function Comparison({ cover }: { cover: string }) {
  return (
    <Layer show={[PRESS.compare]}>
      <Screen src={cover} rect={[0, 0, APP.width, APP.height]} />
      <Layer show={[PRESS.compare, MOMENT.bars + 0.95]}>
        {BARS.map(([x, y, width]) => (
          <div key={x}>
            <div className="demo-blank" style={boxed([x - 1, y - 1, width + 2, GROUND - y + 1])} />
            <Layer
              style={{ ...boxed([x, y, width, GROUND - y]), transformOrigin: 'bottom' }}
              pose={(now) => ({ transform: `scaleY(${ramp(now, MOMENT.bars, 0.8)})` })}
            >
              <Piece src={cover} size={APP} rect={[x, y, width, GROUND - y]} style={{ left: 0, top: 0 }} />
            </Layer>
          </div>
        ))}
      </Layer>
    </Layer>
  );
}

const HOURS = Array.from({ length: 12 }, (_, hour) => hour * 30);

/** The lens of the site. While the backend waits it is a clock, and then it opens the answer. */
function Lens({ layout }: { layout: Layout }) {
  const dial = useRef<SVGGElement>(null);
  const hand = useRef<SVGPathElement>(null);
  useFrame((now) => {
    const lens = lensAt(layout, now);
    dial.current?.setAttribute('opacity', `${lens.dial}`);
    hand.current?.setAttribute('transform', `rotate(${lens.hand})`);
  });
  return (
    <Layer
      className="demo-lens"
      show={[PRESS.run, 12.4]}
      pose={(now) => {
        const { x, y, scale, opacity } = lensAt(layout, now);
        return { transform: at(x, y, scale), opacity };
      }}
    >
      <svg viewBox="-72 -72 144 144" aria-hidden="true">
        <circle r="60" />
        <path d="M55 0H67M-55 0H-67M0 55V67M0 -55V-67" />
        <g ref={dial}>
          {HOURS.map((angle) => (
            <path key={angle} transform={`rotate(${angle})`} d="M0 -46V-52" />
          ))}
          <path ref={hand} d="M0 6V-40" />
        </g>
      </svg>
    </Layer>
  );
}

/** The edges of the window. Each one is a line that moves, because changing the size of a box is slow. */
function Edges({ layout }: { layout: Layout }) {
  const { width, height } = scenes[layout].size;
  const edge = (side: 'left' | 'right' | 'top' | 'bottom') => (now: number) => {
    const { left, top, bottom } = frameAt(layout, now).margin;
    const across = side === 'top' || side === 'bottom';
    const x = side === 'left' ? left : side === 'right' ? width - 1 : 0;
    const y = side === 'top' ? top : side === 'bottom' ? height - bottom - 1 : 0;
    return {
      transform: `translate(${x}px, ${y}px)`,
      clipPath: across ? `inset(0 0 0 ${left}px)` : `inset(${top}px 0 ${bottom}px 0)`,
      opacity: Math.min(1, Math.max(left, top) / 24),
    };
  };
  return (
    <>
      <Layer className="demo-edge" style={{ width: 1, height }} pose={edge('left')} />
      <Layer className="demo-edge" style={{ width: 1, height }} pose={edge('right')} />
      <Layer className="demo-edge" style={{ width, height: 1 }} pose={edge('top')} />
      <Layer className="demo-edge" style={{ width, height: 1 }} pose={edge('bottom')} />
    </>
  );
}

/**
 * VSentinel is an inspection. The window makes room for the explanations, the camera goes where the hand goes, and
 * everything moves straight.
 */
function View({ layout, covers }: ViewProps) {
  const cover = covers[0]?.src ?? '';
  const camera = (now: number) => {
    const { middle, camera } = frameAt(layout, now);
    return {
      transform: at(middle.x - camera.x * camera.zoom, middle.y - camera.y * camera.zoom, camera.zoom),
    };
  };
  return (
    <>
      <div className="demo-paper" />
      <Layer
        className="demo-window"
        pose={(now) => {
          const { left, top, bottom } = frameAt(layout, now).margin;
          return { clipPath: `inset(${top}px 0 ${bottom}px ${left}px)` };
        }}
      >
        <Layer show={[0, MOMENT.answer]} pose={camera}>
          <Layer show={[0, PRESS.newTest]}>
            <Screen src={cover} rect={[0, 0, APP.width, APP.height]} />
          </Layer>
          <Test />
        </Layer>
        <Layer
          className="demo-veil"
          show={[PRESS.run, MOMENT.answer + 0.9]}
          pose={(now) => ({ opacity: now < MOMENT.answer ? ramp(now, PRESS.run + 0.1, 0.4) * 0.94 : 1 })}
        />
        <Layer
          className="demo-window"
          show={[MOMENT.answer, PRESS.compare]}
          pose={(now) => {
            const { middle } = frameAt(layout, now);
            return { clipPath: `circle(${lensAt(layout, now).opened}px at ${middle.x}px ${middle.y}px)` };
          }}
        >
          <Layer pose={camera}>
            <Answer />
          </Layer>
        </Layer>
        <Layer show={[PRESS.compare]} pose={camera}>
          <Comparison cover={cover} />
        </Layer>
      </Layer>
      <Edges layout={layout} />
      <Lens layout={layout} />
      <Pointer place={(now) => pointerAt(layout, now)} presses={presses} />
    </>
  );
}

export const demo: DemoModule = {
  scenes,
  names: {
    steps: ['choose', 'run', 'read', 'check', 'compare'],
    presses: Object.keys(PRESS),
  },
  kind: 'lens',
  images: Object.values(addresses),
  View,
};
