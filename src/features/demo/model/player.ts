/**
 * A press of the demonstration. The pointer does it at `at`. A visitor can do it from `open` on, which is when the app
 * is still and the place is in view: the rest of the time is only the pointer travelling.
 */
export type Press = { at: number; open: number };

/** The time of a demonstration, in seconds: how long it is, where each step starts and when something is pressed. */
export type Score = { duration: number; steps: readonly number[]; presses: readonly Press[] };

/** Where a demonstration is. Everything on the stage comes from `now`, and nothing else moves anything. */
export type Moment = {
  now: number;
  /** Who presses the app: the pointer that demonstrates, or the visitor. */
  driver: 'pointer' | 'visitor';
  playing: boolean;
  /** The time stopped until the visitor presses the next place. */
  waiting: boolean;
  /** How many presses are behind, for the visitor. */
  done: number;
  /** Until this moment the time runs faster, since the visitor already pressed what the pointer would still go to. */
  catchUp: number;
  /** The line of time is being dragged. */
  held: boolean;
};

const CATCH_UP_SPEED = 10;

/** The end of a demonstration is the cover of the page, so that is also where it waits to be played. */
export const atRest = ({ duration }: Score): Moment => ({
  now: duration,
  driver: 'pointer',
  playing: false,
  waiting: false,
  done: 0,
  catchUp: 0,
  held: false,
});

/** Whether the demonstration has reached its end. */
export const isOver = ({ duration }: Score, { now }: Pick<Moment, 'now'>) => now >= duration;

/** Position of the step that a moment belongs to. */
export const stepAt = ({ steps }: Score, now: number) =>
  Math.max(
    0,
    steps.findLastIndex((start) => start <= now),
  );

/** Lets some seconds pass. The visitor is never taken over a press: the time stops there and waits. */
export function advance(score: Score, moment: Moment, seconds: number): Moment {
  if (!moment.playing || moment.held || moment.waiting) return moment;
  const now = moment.now + seconds * (moment.now < moment.catchUp ? CATCH_UP_SPEED : 1);
  const next = moment.driver === 'visitor' ? score.presses[moment.done] : undefined;
  if (next && now >= next.open) return { ...moment, now: Math.max(moment.now, next.open), waiting: true };
  if (now >= score.duration) return atRest(score);
  return { ...moment, now };
}

/** Goes to a moment. The app then shows it as if every press before it had happened. */
export function jump(score: Score, moment: Moment, to: number): Moment {
  const now = Math.min(score.duration, Math.max(0, to));
  // On the cover nobody is using the app any more.
  if (now === score.duration) return { ...atRest(score), held: moment.held };
  return {
    ...moment,
    now,
    waiting: false,
    done: score.presses.filter(({ at }) => at <= now).length,
    catchUp: 0,
  };
}

/**
 * Follows the line of time. Dragging it out of the cover plays from there once it is let go. The arrows leave it
 * paused, or the time would run back to the end before the next key.
 */
export const scrub = (score: Score, moment: Moment, to: number): Moment =>
  jump(score, { ...moment, playing: moment.held && (moment.playing || isOver(score, moment)) }, to);

/** Pauses, goes on, or starts again when it is over. */
export const toggle = (score: Score, moment: Moment): Moment =>
  isOver(score, moment)
    ? jump(score, { ...moment, playing: true }, 0)
    : { ...moment, playing: !moment.playing };

/** Goes to the start of a step and plays from there. */
export const goToStep = (score: Score, moment: Moment, step: number): Moment =>
  jump(score, { ...moment, playing: true }, score.steps[step] ?? 0);

/** Gives the app to the visitor, from the start of the step they were watching. */
export const take = (score: Score, moment: Moment): Moment =>
  goToStep(score, { ...moment, driver: 'visitor' }, isOver(score, moment) ? 0 : stepAt(score, moment.now));

/** Gives the app back to the pointer, which goes on from the same moment. */
export const watch = (moment: Moment): Moment => ({
  ...moment,
  driver: 'pointer',
  waiting: false,
  playing: true,
});

/** The visitor pressed the marked place. */
export function press(score: Score, moment: Moment): Moment {
  if (!moment.waiting) return moment;
  return {
    ...moment,
    waiting: false,
    playing: true,
    done: moment.done + 1,
    catchUp: score.presses[moment.done]?.at ?? 0,
  };
}
