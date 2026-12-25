import type { Point } from '@/shared/lib/projection';
import states from '../../data/data-portal/states.generated.json';
import type { Score } from '../../model/player';
import type { DemoWords, Layout, Scene } from '../../model/scene';
import type { Rect, States } from '../../model/states';
import { track } from '../../model/timing';
import { COVER, createWindow, middleOf, NO_MARGIN, SIZE } from '../../model/window';

type Press = 'tables' | 'search' | 'row' | 'request' | 'groups' | 'back';
const { places } = states as unknown as States<string, Press>;

/** When each thing is pressed. The app changes at that very moment, as the real one does. */
export const PRESS = {
  tables: 2.5,
  search: 4.2,
  row: 7.2,
  request: 10.5,
  groups: 13.3,
  back: 18.3,
} as const satisfies Record<Press, number>;

/** From when the visitor can press each one: the app is still, and the explanation is already there. */
const OPEN: Record<Press, number> = {
  tables: 2.1,
  search: 3.6,
  row: 6.3,
  request: 10.25,
  groups: 12.9,
  back: 17.9,
};

const STEPS = { search: 0, open: 6.1, request: 9.8, ask: 12.6 } as const;

/** Moments that are not a press. */
export const MOMENT = {
  /** The camera left the agent out of the window, and the conversation of the cover goes away with it. */
  fresh: 1.46,
  /** The portal waits for the person to stop typing, and only then asks. */
  found: 5.4,
  answers: [14.3, 14.9, 15.5, 15.9],
  leave: 19.2,
} as const;

/** How long it lasts, where each step starts and where the visitor can press. */
export const score: Score = {
  duration: 20.8,
  steps: Object.values(STEPS),
  presses: (Object.keys(PRESS) as Press[]).map((name) => ({ at: PRESS[name], open: OPEN[name] })),
};

/** Shared with the view, which places its parts through the same window and camera. */
export const appWindow = createWindow({
  wide: {
    margin: track(NO_MARGIN, [
      [0.55, 0.9, { left: 292, top: 36, bottom: 36 }],
      [MOMENT.leave, 1, NO_MARGIN],
    ]),
    camera: track(COVER.wide, [
      [0.55, 0.9, { x: 339, y: 258, zoom: 1.2 }],
      [9.55, 0.65, { x: 462 }],
      [10.6, 0.75, { x: 640, y: 400 }],
      [13.4, 0.85, { x: 979, y: 240, zoom: 1.35 }],
      [17.1, 0.75, { x: 339, y: 258, zoom: 1.2 }],
      [MOMENT.leave, 1, COVER.wide],
    ]),
  },
  tall: {
    margin: track(NO_MARGIN, [
      [0.55, 0.9, { top: 124 }],
      [MOMENT.leave, 1, NO_MARGIN],
    ]),
    camera: track(COVER.tall, [
      [0.55, 0.9, { x: 278, y: 230, zoom: 0.9 }],
      [2.7, 0.75, { x: 215, y: 310 }],
      [7.4, 0.7, { y: 260 }],
      [9.55, 0.65, { x: 610, y: 230 }],
      [10.6, 0.75, { x: 640, y: 400, zoom: 0.85 }],
      [13.4, 0.85, { x: 1045, y: 260, zoom: 0.8 }],
      [17.1, 0.75, { x: 199, y: 165, zoom: 0.9 }],
      [MOMENT.leave, 1, COVER.tall],
    ]),
  },
});
const { toStage, placeOnStage } = appWindow;

/** The field is larger than its text, and a whole line of the list answers. */
const AREAS: Record<Press, Rect> = {
  ...places,
  search: [48, 237, 326, 44],
  row: [58, 346, 300, 54],
};

const away = { x: 1330, y: 860 };
const handAt = track(away, [
  [0.9, 1.3, middleOf(places.tables)],
  [2.9, 0.95, middleOf(places.search)],
  [5.7, 0.85, middleOf(places.row)],
  [9.4, 0.85, middleOf(places.request)],
  [11.8, 0.9, middleOf(places.groups)],
  [16.9, 1, middleOf(places.back)],
  [18.8, 1, { x: 1330, y: 760 }],
]);
/** The pointer on the stage, so it follows the window and the camera. */
export const pointerAt = (layout: Layout, now: number) => toStage(layout, now, handAt(now));

/**
 * The way from the question to the access, with one stop for each thing that was found. It is under the explanations,
 * so a phone, which has no room there, does not show it.
 */
export const STOPS = [
  { at: MOMENT.found, name: 'sales' },
  { at: PRESS.row + 0.2, name: 'fact_sales_daily' },
  { at: MOMENT.answers[0], name: 'sales_readers' },
] as const;
/** Left, top and distance between the stops, in pixels of the stage. */
export const ROUTE = { x: 38, top: 480, gap: 62 };

/** Taken from the moments above, so the words cannot miss a step. */
export type Step = keyof typeof STEPS;
/** The explanations of this demonstration. */
export type NoteName = 'start' | 'search' | 'table' | 'group' | 'agent';
/** What has to be written in every language for this demonstration. */
export type Words = DemoWords<Step, Press, NoteName>;

const NOTES: Record<NoteName, { from: number; until: number; target: Point; tall: Point }> = {
  start: { from: 0.88, until: 2.7, target: { x: 144, y: 239 }, tall: { x: 340, y: 186 } },
  search: { from: 4.5, until: 7.1, target: { x: 56, y: 372 }, tall: { x: 290, y: 372 } },
  table: { from: 7.6, until: 9.5, target: { x: 56, y: 470 }, tall: { x: 170, y: 352 } },
  group: { from: 11.2, until: 13.1, target: { x: 446, y: 345 }, tall: { x: 640, y: 276 } },
  agent: { from: 14.5, until: 17, target: { x: 826, y: 306 }, tall: { x: 1110, y: 292 } },
};

function sceneFor(layout: Layout): Scene<NoteName> {
  return {
    size: SIZE[layout],
    score,
    rest: layout === 'wide' ? { x: 24, y: 110 } : { x: 8, y: 12 },
    spots: (Object.keys(PRESS) as Press[]).map((name) => {
      const area = placeOnStage(layout, OPEN[name], AREAS[name]);
      return { area, mark: area };
    }),
    notes: (Object.keys(NOTES) as NoteName[]).map((name) => {
      const { from, until, target, tall } = NOTES[name];
      return {
        name,
        from,
        until,
        at: layout === 'wide' ? [24, 110, 244] : [8, 8, 342],
        target: (now) => toStage(layout, now, layout === 'wide' ? target : tall),
      };
    }),
  };
}

/** Built once for each layout, because the places differ on a phone. */
export const scenes: Record<Layout, Scene<NoteName>> = { wide: sceneFor('wide'), tall: sceneFor('tall') };
