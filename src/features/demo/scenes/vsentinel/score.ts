import type { Point } from '@/shared/lib/projection';
import states from '../../data/vsentinel/states.generated.json';
import type { Score } from '../../model/player';
import type { DemoWords, Layout, Scene } from '../../model/scene';
import type { Rect, States } from '../../model/states';
import { easeInOut, linear, ramp, track } from '../../model/timing';
import { COVER, createWindow, middleOf, NO_MARGIN, SIZE } from '../../model/window';

type Place =
  'newTest' | 'repository' | 'first' | 'second' | 'third' | 'run' | 'logic' | 'resource' | 'compare';
const { images, places } = states as unknown as States<'first' | 'second' | 'third', Place>;

/** When each thing is pressed. The app changes at that very moment, as the real one does. */
export const PRESS = {
  newTest: 2.05,
  repository: 3.7,
  first: 5.35,
  second: 5.75,
  third: 6.15,
  run: 7.2,
  logic: 13.3,
  resource: 13.95,
  compare: 15.9,
} as const;

/** From when the visitor can press each one: the app is still, and the explanation is already there. */
const OPEN: Record<keyof typeof PRESS, number> = {
  newTest: 1.75,
  repository: 3.35,
  first: 5,
  second: 5.5,
  third: 5.9,
  run: 6.86,
  logic: 13.06,
  resource: 13.6,
  compare: 15.6,
};

const STEPS = { choose: 0, run: 6.35, read: 9.03, check: 11.9, compare: 14.55 } as const;

/** Moments that are not a press. */
export const MOMENT = {
  /** The pointer is over the button, which changes its colour. */
  hover: 6.85,
  /** The answer arrives, and the lens opens it. */
  answer: 9.02,
  scroll: 12.1,
  bars: 16.35,
  leave: 18.7,
} as const;

/** How long it lasts, where each step starts and where the visitor can press. */
export const score: Score = {
  duration: 20,
  steps: Object.values(STEPS),
  presses: (Object.keys(PRESS) as (keyof typeof PRESS)[]).map((name) => ({
    at: PRESS[name],
    open: OPEN[name],
  })),
};

/** How much the answer scrolls to show what can be marked. */
const SCROLL = 260;
/** How far the answer has scrolled. Places below it are moved by the same amount. */
export const scrolled = (now: number) => SCROLL * ramp(now, MOMENT.scroll, 0.9, easeInOut);

const marginAt = {
  wide: track(NO_MARGIN, [
    [0.55, 0.9, { left: 292, top: 36, bottom: 36 }],
    [MOMENT.leave, 1, NO_MARGIN],
  ]),
  tall: track(NO_MARGIN, [
    [0.55, 0.9, { top: 124 }],
    [MOMENT.leave, 1, { top: 0 }],
  ]),
};

/** The camera goes where the hand goes, and gets there before it. */
const cameraAt = {
  wide: track(COVER.wide, [
    [0.55, 0.9, { x: 353, y: 268, zoom: 1.15 }],
    [2.35, 0.8, { x: 500, y: 562, zoom: 1.3 }],
    [4.05, 0.8, { x: 941, y: 500, zoom: 1.2 }],
    [MOMENT.answer, 0.01, { x: 600, y: 352, zoom: 1.25 }],
    [12, 0.9, { x: 955, y: 552, zoom: 1.25 }],
    [14.75, 0.8, { x: 353, y: 268, zoom: 1.15 }],
    [16.1, 0.9, { x: 722, y: 458, zoom: 0.9 }],
    [MOMENT.leave, 1, COVER.wide],
  ]),
  tall: track(COVER.tall, [
    [0.55, 0.9, { x: 176, y: 160, zoom: 1 }],
    [2.35, 0.8, { x: 440, y: 610, zoom: 1 }],
    [4.05, 0.8, { x: 936, y: 416, zoom: 0.8 }],
    [6.2, 0.55, { y: 600 }],
    [MOMENT.answer, 0.01, { x: 566, y: 372, zoom: 0.64 }],
    [12, 0.9, { x: 1010, y: 640, zoom: 0.95 }],
    [14.75, 0.8, { x: 176, y: 160, zoom: 1 }],
    [16.1, 0.9, { x: 505, y: 628, zoom: 0.86 }],
    [MOMENT.leave, 1, COVER.tall],
  ]),
};

/** Shared with the view, which places its parts through the same window and camera. */
export const appWindow = createWindow({
  wide: { margin: marginAt.wide, camera: cameraAt.wide },
  tall: { margin: marginAt.tall, camera: cameraAt.tall },
});
const { frameAt, toStage, placeOnStage } = appWindow;

/** Places of the answer are measured before it scrolls. */
const onScroll = ({ x, y }: Point, now: number): Point => ({ x, y: y - scrolled(now) });
const scrolledRect = ([x, y, width, height]: Rect): Rect => [x, y - SCROLL, width, height];

/** The box of a tool is the part of the screen that changes when it is chosen. Its tick is on the left. */
const cardOf = ([x, y, width, height]: Rect): Rect => [x + 2, y + 2, width - 4, height - 4];
const tickOf = (change: Rect): Rect => {
  const [x, y, , height] = cardOf(change);
  return [x + 16, y + height / 2 - 8, 16, 16];
};
const labelled = ([x, y]: Rect, width: number): Rect => [x, y, width, 20];

const spots: Record<keyof typeof PRESS, { area: Rect; mark?: Rect }> = {
  newTest: { area: places.newTest },
  repository: { area: [places.repository[0], places.repository[1], 210, 16] },
  first: { area: cardOf(images.first), mark: tickOf(images.first) },
  second: { area: cardOf(images.second), mark: tickOf(images.second) },
  third: { area: cardOf(images.third), mark: tickOf(images.third) },
  run: { area: places.run },
  logic: { area: labelled(scrolledRect(places.logic), 70) },
  resource: { area: labelled(scrolledRect(places.resource), 92) },
  compare: { area: places.compare },
};

/** The pointer, in pixels of the app. It leaves for each place in time to press it. */
const away = { x: 1330, y: 860 };
const handAt = track(away, [
  [0.7, 1.15, middleOf(places.newTest)],
  [2.5, 0.95, middleOf(places.repository)],
  [4.3, 0.85, middleOf(tickOf(images.first))],
  [5.42, 0.24, middleOf(tickOf(images.second))],
  [5.82, 0.24, middleOf(tickOf(images.third))],
  [6.4, 0.5, middleOf(places.run)],
  [11.9, 1.1, middleOf(scrolledRect(places.logic))],
  [13.5, 0.36, middleOf(scrolledRect(places.resource))],
  [14.55, 1.05, middleOf(places.compare)],
  [16.3, 1, { x: 1330, y: 760 }],
]);
/** The pointer on the stage, so it follows the window and the camera. */
export const pointerAt = (layout: Layout, now: number) => toStage(layout, now, handAt(now));

/** The lens leaves the button, becomes a clock while the backend waits, and opens the answer where the problem is. */
export function lensAt(layout: Layout, now: number) {
  const { middle } = frameAt(layout, now);
  const button = toStage(layout, now, middleOf(places.run));
  const line = toStage(layout, now, onScroll({ x: 742, y: 206 }, now));
  const out = ramp(now, PRESS.run + 0.05, 0.6, easeInOut);
  const back = ramp(now, MOMENT.answer + 0.03, 0.8, easeInOut);
  const [from, to, way] = now < MOMENT.answer ? [button, middle, out] : [middle, line, back];
  const large = layout === 'wide' ? 1.55 : 1.25;
  return {
    x: from.x + (to.x - from.x) * way,
    y: from.y + (to.y - from.y) * way,
    scale: 0.5 + out * (large - 0.5) - back * (large - (layout === 'wide' ? 0.8 : 0.5)),
    opacity: ramp(now, PRESS.run, 0.15) * (1 - ramp(now, 12, 0.35)),
    dial: ramp(now, PRESS.run + 0.45, 0.25) * (1 - ramp(now, 9, 0.2)),
    hand: 360 * ramp(now, PRESS.run + 0.6, 1.2, linear),
    /** Radius of what the lens has opened of the answer. */
    opened: ramp(now, MOMENT.answer + 0.03, 0.75, easeInOut) * (layout === 'wide' ? 760 : 320),
  };
}

/** Taken from the moments above, so the words cannot miss a step. */
export type Step = keyof typeof STEPS;
/** The presses, in the order of the moments above. */
export type PressName = keyof typeof PRESS;
/** The explanations of this demonstration. */
export type NoteName = 'test' | 'repository' | 'tools' | 'wait' | 'saved' | 'person' | 'metrics';
/** What has to be written in every language for this demonstration. */
export type Words = DemoWords<Step, PressName, NoteName>;

const TIMES: Record<NoteName, [from: number, until: number]> = {
  test: [0.88, 2.2],
  repository: [2.48, 4],
  tools: [4.12, 6.45],
  wait: [7.15, 8.95],
  saved: [9.9, 11.95],
  person: [12.18, 14.55],
  metrics: [16.35, 18.6],
};
/** Where each explanation starts in the wide margin, near the height of what it talks about. */
const HEIGHT: Record<NoteName, number> = {
  test: 150,
  repository: 330,
  tools: 120,
  wait: 230,
  saved: 400,
  person: 250,
  metrics: 380,
};

/** What each explanation points to, in the app. The line arrives from the left, or from the right on a phone. */
function targetOf(note: NoteName, layout: Layout, now: number): Point {
  const beside = ([x, y, , height]: Rect, gap: number) => ({ x: x - gap, y: y + height / 2 });
  if (layout === 'tall') {
    const after = ([x, y, , height]: Rect, width: number) => ({ x: x + width, y: y + height / 2 });
    switch (note) {
      case 'test':
        return after(places.newTest, 68);
      case 'repository':
        return after(places.repository, 200);
      case 'tools':
        return { x: 1060, y: images.first[1] + 2 };
      case 'saved':
        return onScroll({ x: 478, y: 478 }, now);
      case 'person':
        return onScroll(after(places.logic, 74), now);
      default:
        return { x: 570, y: 512 };
    }
  }
  switch (note) {
    case 'test':
      return beside(places.newTest, 6);
    case 'repository':
      return beside(places.repository, 5);
    case 'tools':
      return { x: images.first[0], y: 463 };
    case 'saved':
      return onScroll({ x: 300, y: 478 }, now);
    case 'person':
      return onScroll(beside(places.logic, 9), now);
    default:
      return { x: 330, y: 660 };
  }
}

function sceneFor(layout: Layout): Scene<NoteName> {
  return {
    size: SIZE[layout],
    score,
    rest: layout === 'wide' ? { x: 24, y: 250 } : { x: 8, y: 12 },
    spots: (Object.keys(PRESS) as PressName[]).map((name) => {
      const { area, mark = area } = spots[name];
      return {
        area: placeOnStage(layout, OPEN[name], area),
        mark: placeOnStage(layout, OPEN[name], mark),
      };
    }),
    notes: (Object.keys(TIMES) as NoteName[]).map((name) => ({
      name,
      from: TIMES[name][0],
      until: TIMES[name][1],
      at: layout === 'wide' ? [24, HEIGHT[name], 244] : [8, 8, 342],
      target: (now) => {
        if (name !== 'wait') return toStage(layout, now, targetOf(name, layout, now));
        // The clock is on the stage and not in the app.
        const { x, y, scale } = lensAt(layout, now);
        return layout === 'wide' ? { x: x - 60 * scale - 4, y } : { x, y: y - 60 * scale - 4 };
      },
    })),
  };
}

/** Built once for each layout, because the places differ on a phone. */
export const scenes: Record<Layout, Scene<NoteName>> = { wide: sceneFor('wide'), tall: sceneFor('tall') };
