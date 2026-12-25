import type { Point } from '@/shared/lib/projection';
import states from '../../data/ockhamlink/states.generated.json';
import type { Score } from '../../model/player';
import type { DemoWords, Layout, Scene } from '../../model/scene';
import type { Rect, States } from '../../model/states';
import { easeInOut, linear, ramp, track } from '../../model/timing';
import { COVER, createWindow, middleOf, NO_MARGIN, SIZE } from '../../model/window';

type Press = 'again' | 'field' | 'shorten' | 'turn' | 'code' | 'reveal' | 'return';
const { places } = states as unknown as States<string, Press | 'link' | 'qr' | 'address'>;

/** When each thing is pressed. The app changes at that very moment, as the real one does. */
export const PRESS = {
  again: 2.05,
  field: 3.6,
  shorten: 5.3,
  turn: 13.3,
  code: 15,
  reveal: 16.2,
  return: 19.2,
} as const satisfies Record<Press, number>;

/** From when the visitor can press each one: the app is still, and the explanation is already there. */
const OPEN: Record<Press, number> = {
  again: 1.75,
  field: 3.2,
  shorten: 4.6,
  turn: 12.9,
  code: 14.6,
  reveal: 15.7,
  return: 18.9,
};

const STEPS = { paste: 0, cut: 4.5, link: 9.3, check: 11.8 } as const;

/** Moments that are not a press. */
export const MOMENT = {
  /** The address leaves the field and lies on the paper. */
  laid: 5.45,
  counted: 6.9,
  named: 7.2,
  cut: 7.9,
  /** What is left goes to its place in the app. */
  placed: 9.2,
  /** The app answers, and the address is there. */
  revealed: 16.6,
  leave: 19.8,
} as const;

/** How long it lasts, where each step starts and where the visitor can press. */
export const score: Score = {
  duration: 21.2,
  steps: Object.values(STEPS),
  presses: (Object.keys(PRESS) as Press[]).map((name) => ({ at: PRESS[name], open: OPEN[name] })),
};

/** The two sides of the app are under one panel, which goes from one to the other. */
export const PANEL = { right: 640, left: 160, top: 60, width: 480, height: 680 };
const TURN = 0.65;
/** Left side of the panel. Halfway it hides both sides, and that is when the app changes under it. */
export const panelAt = track({ x: PANEL.right }, [
  [PRESS.turn, TURN, { x: PANEL.left }],
  [PRESS.return, TURN, { x: PANEL.right }],
]);
/** When the panel is about halfway and hides both sides, a little before half of the turn. */
export const halfway = (press: number) => press + TURN * 0.46;
/** When the panel has arrived at the other side. */
export const turned = (press: number) => press + TURN;

/** Shared with the view, which places its parts through the same window and camera. */
export const appWindow = createWindow({
  wide: {
    margin: track(NO_MARGIN, [
      [0.55, 0.9, { left: 292, top: 36, bottom: 36 }],
      [MOMENT.leave, 1, NO_MARGIN],
    ]),
    camera: track(COVER.wide, [
      [0.55, 0.9, { x: 400, y: 440, zoom: 1.2 }],
      [11.9, 0.8, { x: 800, y: 430, zoom: 1.1 }],
      [13.5, 0.8, { x: 870, y: 440, zoom: 1.2 }],
      [18.15, 0.7, { x: 480, y: 430, zoom: 1.1 }],
      [MOMENT.leave, 1, COVER.wide],
    ]),
  },
  tall: {
    margin: track(NO_MARGIN, [
      [0.55, 0.9, { top: 124 }],
      [MOMENT.leave, 1, NO_MARGIN],
    ]),
    camera: track(COVER.tall, [
      [0.55, 0.9, { x: 400, y: 550, zoom: 0.78 }],
      [11.9, 0.8, { x: 880, y: 440, zoom: 0.78 }],
      [13.5, 0.8, { x: 880, y: 480, zoom: 0.88 }],
      [18.15, 0.7, { x: 400, y: 440, zoom: 0.78 }],
      [MOMENT.leave, 1, COVER.tall],
    ]),
  },
});
const { frameAt, toStage, placeOnStage } = appWindow;

const away = { x: 1330, y: 860 };
const handAt = track(away, [
  [0.7, 1.15, middleOf(places.again)],
  [2.5, 0.95, middleOf(places.field)],
  [4.3, 0.75, middleOf(places.shorten)],
  [12, 1, middleOf(places.turn)],
  [14, 0.8, middleOf(places.code)],
  [15.3, 0.7, middleOf(places.reveal)],
  [18.1, 0.9, middleOf(places.return)],
  [19.6, 1, { x: 1330, y: 760 }],
]);
/** The pointer on the stage, so it follows the window and the camera. */
export const pointerAt = (layout: Layout, now: number) => toStage(layout, now, handAt(now));

/** The address on the paper, in the middle of the window: how large it is, and how far from it the rest is. */
export const PAPER = {
  wide: { letter: 25, counter: -112, code: 96, reach: 380 },
  tall: { letter: 12, counter: -92, code: 74, reach: 175 },
} as const;
/** The paper follows the middle of the window, which moves when the window opens. */
export const paperMiddle = (layout: Layout, now: number) => frameAt(layout, now).middle;

/** The code waits under the address, takes its place when it is cut, and then goes to the app. */
export function codeAt(layout: Layout, now: number) {
  const { x, y } = paperMiddle(layout, now);
  const [, , , height] = placeOnStage(layout, now, places.link);
  const place = toStage(layout, now, middleOf(places.link));
  const up = ramp(now, MOMENT.cut + 0.55, 0.5, easeInOut);
  const home = ramp(now, MOMENT.placed, 0.55, easeInOut);
  const from = y + PAPER[layout].code * (1 - up);
  return {
    x: x + (place.x - x) * home,
    y: from + (place.y - from) * home,
    scale: 1 + up * 0.35 - home * (1.35 - height / 110),
    opacity: ramp(now, MOMENT.named, 0.1) * (1 - ramp(now, MOMENT.placed + 0.4, 0.25)),
  };
}
/** Where the blade is, from one end of the address to the other. */
export const bladeAt = (now: number) => ramp(now, MOMENT.cut, 0.7, linear);

/** Taken from the moments above, so the words cannot miss a step. */
export type Step = keyof typeof STEPS;
/** The explanations of this demonstration. */
export type NoteName = 'short' | 'long' | 'count' | 'left' | 'hidden' | 'reveal';
/** What has to be written in every language for this demonstration. */
export type Words = DemoWords<Step, Press, NoteName>;

type NotePlan = { from: number; until: number; y: number; target: Point; tall: Point };
const beside = ([x, y, , height]: Rect, gap = 8): Point => ({ x: x - gap, y: y + height / 2 });
const after = ([x, y, width, height]: Rect, gap = 8): Point => ({ x: x + width + gap, y: y + height / 2 });
const NOTES: Record<NoteName, NotePlan> = {
  short: { from: 0.88, until: 2.2, y: 400, target: beside(places.link), tall: after(places.link) },
  long: { from: 2.45, until: 5.2, y: 230, target: beside(places.field), tall: after(places.field) },
  count: { from: 6.3, until: 8.7, y: 130, target: { x: 0, y: 0 }, tall: { x: 0, y: 0 } },
  left: { from: 9.9, until: 11.9, y: 330, target: beside(places.qr), tall: after(places.qr) },
  hidden: { from: 12.1, until: 13.5, y: 330, target: beside(places.turn), tall: after(places.turn) },
  reveal: { from: 16.8, until: 18, y: 400, target: beside(places.address), tall: after(places.address) },
};

function sceneFor(layout: Layout): Scene<NoteName> {
  return {
    size: SIZE[layout],
    score,
    rest: layout === 'wide' ? { x: 24, y: 250 } : { x: 8, y: 12 },
    spots: (Object.keys(PRESS) as Press[]).map((name) => {
      const area = placeOnStage(layout, OPEN[name], places[name]);
      return { area, mark: area };
    }),
    notes: (Object.keys(NOTES) as NoteName[]).map((name) => {
      const { from, until, y, target, tall } = NOTES[name];
      return {
        name,
        from,
        until,
        at: layout === 'wide' ? [24, y, 244] : [8, 8, 342],
        target: (now) => {
          if (name !== 'count') return toStage(layout, now, layout === 'wide' ? target : tall);
          // The counter is on the paper and not in the app.
          const middle = paperMiddle(layout, now);
          return layout === 'wide'
            ? { x: middle.x - 74, y: middle.y + PAPER.wide.counter }
            : { x: middle.x + 40, y: middle.y + PAPER.tall.counter };
        },
      };
    }),
  };
}

/** Built once for each layout, because the places differ on a phone. */
export const scenes: Record<Layout, Scene<NoteName>> = { wide: sceneFor('wide'), tall: sceneFor('tall') };
