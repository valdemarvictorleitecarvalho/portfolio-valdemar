import { advance, atRest, isOver, type Moment, type Score, stepAt } from './player';

/** What changes only now and then. The rest of a demonstration changes on every frame, and never goes through React. */
export type View = {
  driver: Moment['driver'];
  playing: boolean;
  waiting: boolean;
  /** Position of the press that comes next. */
  next: number;
  over: boolean;
  step: number;
};

/** Holds the time outside React, so a new frame does not render any component. */
export type Clock = {
  get: () => Moment;
  /** The same object until something in it changes, as React asks for. */
  view: () => View;
  change: (update: (moment: Moment) => Moment) => void;
  tick: (seconds: number) => void;
  /** Calls `paint` with every new moment, and right away with the current one. */
  paint: (paint: (now: number) => void) => () => void;
  subscribe: (listener: () => void) => () => void;
};

/** Keeps the moment of one demonstration, and tells what is on the stage and in the controls when it changes. */
export function createClock(score: Score): Clock {
  const painters = new Set<(now: number) => void>();
  const listeners = new Set<() => void>();
  const viewOf = (moment: Moment): View => ({
    driver: moment.driver,
    playing: moment.playing,
    waiting: moment.waiting,
    next: moment.done,
    over: isOver(score, moment),
    step: stepAt(score, moment.now),
  });

  let moment = atRest(score);
  let view = viewOf(moment);

  const change: Clock['change'] = (update) => {
    const before = moment;
    moment = update(moment);
    if (moment === before) return;
    if (moment.now !== before.now) for (const paint of painters) paint(moment.now);
    const after = viewOf(moment);
    if ((Object.keys(after) as (keyof View)[]).every((name) => after[name] === view[name])) return;
    view = after;
    for (const listener of listeners) listener();
  };

  return {
    get: () => moment,
    view: () => view,
    change,
    tick: (seconds) => change((current) => advance(score, current, seconds)),
    paint(paint) {
      painters.add(paint);
      paint(moment.now);
      return () => {
        painters.delete(paint);
      };
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
