import { smoothCurve } from '@/shared/lib/curve';
import { type Point, type Pose, project, transformOf } from '@/shared/lib/projection';
import states from '../../data/tiabete/states.generated.json';
import type { Score } from '../../model/player';
import { boxAround, cornersOf, type DemoWords, type Layout, type Scene } from '../../model/scene';
import type { Rect, States } from '../../model/states';
import { easeSoft, ramp, track } from '../../model/timing';

type Place = 'meal' | 'rice' | 'chicken' | 'portion' | 'register' | 'assistant' | 'send';
const { images, places } = states as unknown as States<'rice-photo' | 'chicken-photo', Place>;

/** Size of the app in its own pixels. Every place below is in them. */
export const APP = { width: 390, height: 844 };

/** When each thing is pressed. The app changes at that very moment, as the real one does. */
export const PRESS = {
  meal: 4.1,
  rice: 5.8,
  chicken: 7.05,
  portion: 8.3,
  register: 9.75,
  assistant: 12.9,
  send: 14.95,
} as const;

/** From when the visitor can press each one: the app is still, and the explanation is already there. */
const OPEN: Record<Place, number> = {
  meal: 3.75,
  rice: 5.52,
  chicken: 6.45,
  portion: 8.17,
  register: 9,
  assistant: 12.75,
  send: 14.7,
};

const STEPS = { glucose: 0, meal: 4, day: 8.85, question: 12 } as const;

/** The phone goes back to its place on the cover. */
export const LEAVE = 19;

/** How long it lasts, where each step starts and where the visitor can press. */
export const score: Score = {
  duration: 20.8,
  steps: Object.values(STEPS),
  presses: (Object.keys(PRESS) as Place[]).map((name) => ({ at: PRESS[name], open: OPEN[name] })),
};

/** Size of the stage here. It is not as tall as the one of the apps used on a computer. */
export const SIZE = { wide: { width: 1104, height: 572 }, tall: { width: 358, height: 520 } };

/**
 * The glucose of an invented day, in mg/dL, along a line that is longer than the stage. It goes up after lunch and
 * stays inside the goals of the app, which are the dashed lines.
 */
export const DAY = {
  length: 3900,
  goals: [180, 70],
  hours: [
    { x: 90, label: '8h' },
    { x: 1210, label: '12h30' },
    { x: 2090, label: '17h' },
  ],
} as const;
/** The curve through these points. The pen, the line and the number all read it. */
export const glucose = smoothCurve([
  [0, 92],
  [170, 121],
  [360, 101],
  [560, 112],
  [1000, 110],
  [1240, 108],
  [1420, 114],
  [1640, 163],
  [1880, 137],
  [2140, 112],
  [2500, 106],
  [2800, 110],
  [DAY.length, 106],
]);
/** Height of a value on the stage. On a phone the line is in the space between the explanation and the app. */
export const levelOf = (layout: Layout, value: number) =>
  layout === 'wide' ? 500 - (value - 70) * 2.1 : 150 - (value - 70) * 0.42;

/** Where the pen is on the line of the day. It only goes far when something happens in the app. */
export const penAt = smoothCurve([
  [0.9, -20],
  [2.5, 590],
  [3.4, 640],
  [PRESS.register, 700],
  [PRESS.register + 0.5, 1180],
  [PRESS.register + 1.7, 1640],
  [12.4, 1730],
  [14.4, 2480],
  [LEAVE, 2560],
  [LEAVE + 1.5, DAY.length],
]);
/** How much of the day has passed out of the left side of the stage. */
export const passedAt = {
  wide: smoothCurve([
    [0, 0],
    [2.6, 20],
    [PRESS.register, 60],
    [PRESS.register + 1.5, 1060],
    [12.4, 1130],
    [14.4, 1900],
    [LEAVE, 1990],
    [LEAVE + 1.6, 2700],
  ]),
  tall: smoothCurve([
    [0, 0],
    [2.6, 330],
    [PRESS.register, 420],
    [PRESS.register + 1.5, 1350],
    [12.4, 1450],
    [14.4, 2200],
    [LEAVE, 2280],
    [LEAVE + 1.6, 3000],
  ]),
};
/** A place of the day on the stage. */
const onDay = (layout: Layout, now: number, x: number): Point => ({
  x: x - passedAt[layout](now),
  y: levelOf(layout, glucose(x)),
});

/** The day as a line of time: the same curve, as short as the demonstration. */
export const timeCurve = (now: number) => (glucose(penAt(now)) - 92) / (163 - 92);

/** Middle and size of each phone of the cover. On a phone each one shows only its first part. */
const COVER = {
  wide: { places: [132, 412, 692, 972].map((x) => ({ x, y: 286 })), scale: 264 / 390, shown: 1 },
  tall: {
    places: [
      { x: 86.5, y: 187.2 },
      { x: 271.5, y: 187.2 },
      { x: 86.5, y: 453.2 },
      { x: 271.5, y: 453.2 },
    ],
    scale: 173 / 390,
    shown: 254 / (844 * (173 / 390)),
  },
};
const place = (layout: Layout, i: number) => COVER[layout].places[i] ?? { x: 0, y: 0 };

/** The phone in use, by its middle on the stage. `shown` is the part of it that is not cut at the bottom. */
type Phone = { x: number; y: number; scale: number; turn: number; roll: number; shown: number };

/** On a phone the app fills the width, and `y` brings a height of the app to the middle of what is seen. */
const NEAR = 0.8;
const showing = (height: number) => 340 - (height - APP.height / 2) * NEAR;

const still = (layout: Layout): Phone => ({
  ...place(layout, 0),
  scale: COVER[layout].scale,
  turn: 0,
  roll: 0,
  shown: COVER[layout].shown,
});
const phoneAt = {
  wide: track(
    still('wide'),
    [
      [0.5, 1.3, { x: 812, y: 332, scale: 0.874, turn: -8, roll: 1.2 }],
      [3.3, 0.9, { y: 306 }],
      [PRESS.meal, 1.1, { y: 236, roll: -0.6 }],
      [7.1, 1, { y: 214 }],
      [PRESS.register, 1.3, { y: 318, roll: 1 }],
      [12.1, 1, { y: 118, roll: -0.6 }],
      [PRESS.send, 1.2, { y: 344, roll: 1.2 }],
      [LEAVE, 1.35, { ...still('wide'), ...place('wide', 2) }],
    ],
    easeSoft,
  ),
  tall: track(
    still('tall'),
    [
      [0.5, 1.3, { x: 179, y: showing(250), scale: NEAR, shown: 1 }],
      [PRESS.meal, 1, { y: showing(400) }],
      [PRESS.rice + 0.05, 0.6, { y: showing(480) }],
      [PRESS.register, 1.3, { y: showing(300) }],
      [12.1, 0.65, { y: showing(619) }],
      [PRESS.send, 1.2, { y: showing(250) }],
      [LEAVE, 1.35, { ...still('tall'), ...place('tall', 2) }],
    ],
    easeSoft,
  ),
};
/** On a phone the app stays under this height, which leaves the space of the explanation and of the day. */
const roofAt = track(
  { y: 0 },
  [
    [0.5, 1.3, { y: 160 }],
    [LEAVE, 1.1, { y: 0 }],
  ],
  easeSoft,
);
/** How many pixels are cut from the top of the phone. A wide stage cuts nothing. */
export const roof = (layout: Layout, now: number) => (layout === 'wide' ? 0 : roofAt(now).y);

const poseOf = (layout: Layout, { x, y, scale, turn, roll }: Omit<Phone, 'shown'>): Pose => {
  const { width, height } = SIZE[layout];
  return { x: x - width / 2, y: y - height / 2, z: 0, turn, roll, scale };
};

/** Pose of the phone as CSS, for an element with the size of the app and its middle in the middle of the stage. */
function phoneStyle(layout: Layout, phone: Phone) {
  const hidden = (1 - phone.shown) * 100;
  return {
    transform: transformOf(poseOf(layout, phone)),
    clipPath: hidden > 0.01 ? `inset(-2px -2px ${hidden}% -2px)` : undefined,
  };
}
/** Where the phone in use is at a moment. */
export const phonePose = (layout: Layout, now: number) => phoneStyle(layout, phoneAt[layout](now));

/** Where a point of the app is on the stage. */
function toStage(layout: Layout, now: number, { x, y }: Point): Point {
  const { width, height } = SIZE[layout];
  const pose = poseOf(layout, phoneAt[layout](now));
  const onStage = project(pose, { x: x - APP.width / 2, y: y - APP.height / 2 });
  return { x: onStage.x + width / 2, y: onStage.y + height / 2 };
}

/** The other phones of the cover wait behind the one in use, and come back when it does. */
const behind = {
  wide: { x: 800, y: 322, scale: 0.636 },
  tall: { x: 179, y: 340, scale: 0.42 },
};
/** One of the other phones: from its place on the cover to behind, and back. */
export function coverPose(layout: Layout, i: number, now: number) {
  const slot = { ...place(layout, i), scale: COVER[layout].scale };
  // The ones at the ends move a little later, so the four do not move as a block.
  const late = i === 0 || i === 3 ? 0.05 : 0;
  const at = track(
    slot,
    [
      [0.4 + late, 1.1, behind[layout]],
      [LEAVE + 0.12 + late, 1.35, slot],
    ],
    easeSoft,
  );
  return phoneStyle(layout, { ...at(now), turn: 0, roll: 0, shown: COVER[layout].shown });
}

const middleOf = ([x, y, width, height]: Rect): Point => ({ x: x + width / 2, y: y + height / 2 });

const fingerAt = track(
  { x: 495, y: 800 },
  [
    [3.3, 0.75, middleOf(places.meal)],
    [4.95, 0.75, middleOf(places.rice)],
    [6.2, 0.8, middleOf(places.chicken)],
    [7.45, 0.8, middleOf(places.portion)],
    [8.9, 0.8, middleOf(places.register)],
    [12, 0.85, middleOf(places.assistant)],
    [14.2, 0.7, middleOf(places.send)],
    [15.4, 0.8, { x: 495, y: 947 }],
  ],
  easeSoft,
);
/** The finger on the stage, so it follows the phone when it moves. */
export const pointerAt = (layout: Layout, now: number) => toStage(layout, now, fingerAt(now));

/** What was eaten goes to the line of the day because the meal was registered, from where it is on the list. */
export const FOODS = [
  { name: 'rice-photo', late: 0, day: { wide: 1330, tall: 1480 } },
  { name: 'chicken-photo', late: 0.14, day: { wide: 1428, tall: 1560 } },
] as const;
/** The foods leave just after the press, one after the other. */
export const foodStart = (late: number) => PRESS.register + 0.12 + late;
/** Side of the picture of a food while it flies. */
export const FOOD_SIZE = { wide: 66, tall: 38 };

/** A food flies in an arc from the list of the meal to its place on the line of the day. */
export function foodAt(layout: Layout, { name, late, day }: (typeof FOODS)[number], now: number) {
  const done = ramp(now, foodStart(late), 0.95, easeSoft);
  const from = toStage(layout, now, middleOf(images[name]));
  const line = onDay(layout, now, day[layout]);
  const to = { x: line.x, y: line.y - FOOD_SIZE[layout] / 2 - (layout === 'wide' ? 12 : 8) };
  const arc = Math.sin(Math.PI * done);
  return {
    x: from.x + (to.x - from.x) * done,
    y: from.y + (to.y - from.y) * done - arc * (layout === 'wide' ? 96 : 24),
    turn: arc * -13,
    scale: 0.95 + arc * 0.18,
  };
}

/** Taken from the moments above, so the words cannot miss a step. */
export type Step = keyof typeof STEPS;
/** The explanations of this demonstration. */
export type NoteName = 'reading' | 'foods' | 'total' | 'day' | 'answer';
/** What has to be written in every language for this demonstration. */
export type Words = DemoWords<Step, Place, NoteName>;

const NOTES: Record<NoteName, { from: number; until: number; target: Point; tall: Point }> = {
  reading: { from: 2.3, until: 3.75, target: { x: 14, y: 190 }, tall: { x: 340, y: 128 } },
  foods: { from: 4.65, until: 5.85, target: { x: 104, y: 537 }, tall: { x: 226, y: 537 } },
  total: { from: 7.3, until: 9.55, target: { x: 18, y: 600 }, tall: { x: 374, y: 597 } },
  day: { from: PRESS.register + 1.1, until: 12.2, target: { x: 1500, y: 10 }, tall: { x: 1600, y: 8 } },
  answer: {
    from: PRESS.send + 0.6,
    until: LEAVE - 0.25,
    target: { x: 64, y: 232 },
    tall: { x: 300, y: 204 },
  },
};

function sceneFor(layout: Layout): Scene<NoteName> {
  return {
    size: SIZE[layout],
    score,
    rest: layout === 'wide' ? { x: 30, y: 60 } : { x: 8, y: 12 },
    spots: (Object.keys(PRESS) as Place[]).map((name) => {
      const area = boxAround(cornersOf(places[name]).map((corner) => toStage(layout, OPEN[name], corner)));
      return { area, mark: area };
    }),
    notes: (Object.keys(NOTES) as NoteName[]).map((name) => {
      const { from, until, target, tall } = NOTES[name];
      const goal = layout === 'wide' ? target : tall;
      return {
        name,
        from,
        until,
        at: layout === 'wide' ? [30, 46, 330] : [8, 8, 342],
        target: (now) => {
          if (name !== 'day') return toStage(layout, now, goal);
          const { x, y } = onDay(layout, now, goal.x);
          return { x, y: y - goal.y };
        },
      };
    }),
  };
}

/** Built once for each layout, because the places differ on a phone. */
export const scenes: Record<Layout, Scene<NoteName>> = { wide: sceneFor('wide'), tall: sceneFor('tall') };
