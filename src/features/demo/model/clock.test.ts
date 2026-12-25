import { describe, expect, it, vi } from 'vitest';
import { createClock } from './clock';
import { jump, type Score, toggle } from './player';

const score: Score = { duration: 10, steps: [0, 5], presses: [{ at: 2, open: 1.5 }] };

/** A clock that plays from the start. */
function playing() {
  const clock = createClock(score);
  clock.change((moment) => jump(score, { ...moment, playing: true }, 0));
  return clock;
}

describe('createClock', () => {
  it('starts at rest on the cover, over and not playing', () => {
    const clock = createClock(score);

    expect(clock.get().now).toBe(10);
    expect(clock.view()).toEqual({
      driver: 'pointer',
      playing: false,
      waiting: false,
      next: 0,
      over: true,
      step: 1,
    });
  });

  it('paints right away and then every new moment, until it is told to stop', () => {
    const clock = playing();
    const paint = vi.fn();

    const stop = clock.paint(paint);
    clock.tick(1);
    clock.tick(1);
    stop();
    clock.tick(1);

    expect(paint.mock.calls).toEqual([[0], [1], [2]]);
  });

  it('does not paint when the time stays the same', () => {
    const clock = playing();
    const paint = vi.fn();
    clock.paint(paint);

    clock.change((moment) => toggle(score, moment));
    clock.tick(1);

    expect(paint).toHaveBeenCalledOnce();
    expect(clock.view().playing).toBe(false);
  });

  it('keeps the same view, and tells nobody, while only the time passes', () => {
    const clock = playing();
    const listener = vi.fn();
    clock.subscribe(listener);
    const before = clock.view();

    clock.tick(1);

    expect(clock.view()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
  });

  it('tells the listeners when the step changes, until they leave', () => {
    const clock = playing();
    const listener = vi.fn();
    const leave = clock.subscribe(listener);

    clock.tick(5);
    expect(listener).toHaveBeenCalledOnce();
    expect(clock.view().step).toBe(1);

    leave();
    clock.tick(5);
    expect(listener).toHaveBeenCalledOnce();
    expect(clock.view().over).toBe(true);
  });
});
