import { describe, expect, it } from 'vitest';
import {
  advance,
  atRest,
  isOver,
  jump,
  type Moment,
  press,
  type Score,
  scrub,
  stepAt,
  take,
  toggle,
  watch,
} from './player';

/** Ten seconds in two steps. Each press can be done a little before the pointer of the demonstration does it. */
const score: Score = {
  duration: 10,
  steps: [0, 5],
  presses: [
    { at: 2, open: 1.5 },
    { at: 7, open: 6 },
  ],
};

/** Lets the time run in small frames, as the browser does. */
const run = (moment: Moment, seconds: number) => {
  let now = moment;
  for (let i = 0; i < Math.round(seconds * 60); i++) now = advance(score, now, 1 / 60);
  return now;
};
const started = () => jump(score, { ...atRest(score), playing: true }, 0);

describe('the demonstration by itself', () => {
  it('rests on the cover, which is its last moment', () => {
    expect(isOver(score, atRest(score))).toBe(true);
    expect(run(atRest(score), 3)).toEqual(atRest(score));
  });

  it('goes through every press without waiting, and ends', () => {
    expect(run(started(), 8).now).toBeCloseTo(8);
    const end = run(started(), 11);
    expect([end.now, end.playing]).toEqual([10, false]);
  });

  it('goes on from the same point after a pause (CA3)', () => {
    const paused = toggle(score, run(started(), 3));
    expect(run(paused, 5).now).toBe(paused.now);
    expect(run(toggle(score, paused), 1).now).toBeCloseTo(4);
  });

  it('starts again after the end', () => {
    expect(toggle(score, atRest(score))).toMatchObject({ now: 0, playing: true });
  });
});

describe('the visitor in control (CA5)', () => {
  it('starts from the beginning of the step, so nothing is skipped', () => {
    expect(take(score, run(started(), 6.5))).toMatchObject({ now: 5, driver: 'visitor' });
    expect(take(score, atRest(score))).toMatchObject({ now: 0, driver: 'visitor', playing: true });
  });

  it('waits for each press for as long as it takes', () => {
    const waiting = run(take(score, started()), 4);
    expect(waiting).toMatchObject({ now: 1.5, waiting: true, done: 0 });
    expect(run(waiting, 60)).toEqual(waiting);
  });

  it('goes quickly to the moment of the press, and then to the next one', () => {
    const pressed = press(score, run(take(score, started()), 4));
    expect(run(pressed, 0.1).now).toBeGreaterThanOrEqual(2);
    expect(run(pressed, 8)).toMatchObject({ now: 6, waiting: true, done: 1 });
  });

  it('reaches the end after the last press, and leaves the app', () => {
    const second = run(press(score, run(take(score, started()), 4)), 8);
    expect(run(press(score, second), 8)).toEqual(atRest(score));
  });

  it('ignores a press that nobody is waiting for', () => {
    const early = run(take(score, started()), 0.5);
    expect(press(score, early)).toEqual(early);
  });

  it('gives the control back at the same moment', () => {
    const waiting = run(take(score, started()), 4);
    const watching = watch(waiting);
    expect(watching).toMatchObject({ driver: 'pointer', now: 1.5, waiting: false });
    expect(run(watching, 2).now).toBeCloseTo(3.5);
  });
});

describe('the line of time (CA6)', () => {
  it('goes to any moment and stays there while it is held', () => {
    const held = { ...jump(score, started(), 8), held: true };
    expect(run(held, 2).now).toBe(8);
  });

  it('counts the presses before that moment as done, in both directions', () => {
    const visitor = take(score, started());
    expect(run(jump(score, visitor, 3), 9)).toMatchObject({ now: 6, waiting: true });
    expect(run(jump(score, jump(score, visitor, 9), 0), 4)).toMatchObject({ now: 1.5, waiting: true });
    expect(isOver(score, run(jump(score, visitor, 7), 9))).toBe(true);
  });

  it('never leaves the demonstration', () => {
    expect(jump(score, started(), -3).now).toBe(0);
    expect(jump(score, started(), 99)).toMatchObject({ now: 10, playing: false });
  });

  it('plays from where it was let go, and stays paused after an arrow', () => {
    const dragged = scrub(score, { ...atRest(score), held: true }, 4);
    expect(run({ ...dragged, held: false }, 1).now).toBeCloseTo(5);
    expect(run(scrub(score, atRest(score), 9.5), 1).now).toBe(9.5);
  });

  it('knows the step of each moment', () => {
    expect([0, 4.9, 5, 10].map((now) => stepAt(score, now))).toEqual([0, 0, 1, 1]);
  });
});
