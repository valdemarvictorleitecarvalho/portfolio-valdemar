import { type MouseEvent, type PointerEvent, type RefObject, useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/shared/lib/motion';

/** How long the button is held until it counts, in milliseconds. Enough to change your mind. */
const HOLD = 900;
/** Letting go brings the line back this many times faster. */
const BACK = 3;

/**
 * A button that has to be held. While it is, `--held` goes from 0 to 1 on the drawing. A keyboard, a screen reader and
 * whoever asked for less movement press it once, because for them holding is only an obstacle.
 */
export function useHold(drawing: RefObject<HTMLElement | null>, done: () => void) {
  const state = useRef({ held: 0, pressed: false, pointed: false, frame: 0 });
  useEffect(() => () => cancelAnimationFrame(state.current.frame), []);

  function run() {
    const now = state.current;
    cancelAnimationFrame(now.frame);
    let last = performance.now();
    const step = (time: number) => {
      const passed = Math.max(0, time - last) / HOLD;
      last = time;
      now.held = Math.min(1, Math.max(0, now.held + (now.pressed ? passed : -passed * BACK)));
      drawing.current?.style.setProperty('--held', `${now.held}`);
      if (now.held === 1) {
        now.held = 0;
        now.pressed = false;
        drawing.current?.style.removeProperty('--held');
        done();
      } else if (now.pressed || now.held > 0) now.frame = requestAnimationFrame(step);
    };
    now.frame = requestAnimationFrame(step);
  }

  const release = () => {
    if (!state.current.pressed) return;
    state.current.pressed = false;
    run();
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0 || prefersReducedMotion()) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      state.current.pointed = true;
      state.current.pressed = true;
      run();
    },
    onPointerUp: release,
    onPointerCancel() {
      // No click follows, so the next one is not of this pointer.
      state.current.pointed = false;
      release();
    },
    onLostPointerCapture: release,
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
    onClick(event: MouseEvent) {
      const { pointed } = state.current;
      state.current.pointed = false;
      // A keyboard sends no clicks to count, and a screen reader on a phone can send one that no pointer began.
      if (event.detail === 0 || !pointed || prefersReducedMotion()) done();
    },
  };
}
