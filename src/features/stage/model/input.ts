import type { Point } from './lens';
import type { createSpin } from './orbit';

/** Pixels a press can move and still be a click. */
const DRAG_THRESHOLD = 6;

/** What the visitor is doing on the stage right now. */
export type StageInput = {
  pointer: Point | null;
  /** When the pointer last moved, in the clock of `performance.now()`. */
  movedAt: number;
  /** A button or finger is down, so the orbit waits: what was pressed must still be there when it is released. */
  pressed: boolean;
  /** Whether the pointer can rest over something. A finger cannot: what it tapped is not being looked at. */
  hovers: boolean;
};

type Options = {
  spin: ReturnType<typeof createSpin>;
  /** A click that was not the end of a drag. The stage can cancel it before a link follows it. */
  onClick: (at: Point, event: MouseEvent) => void;
  signal: AbortSignal;
};

/** Listens to the pointer: moving brings the lens, dragging spins the orbit and a click is passed on. */
export function listenToStage(stage: HTMLElement, { spin, onClick, signal }: Options): StageInput {
  const input: StageInput = { pointer: null, movedAt: 0, pressed: false, hovers: true };
  let press: { start: number; last: number } | null = null;
  let dragged = false;

  const toStage = (event: MouseEvent): Point => {
    const { left, top } = stage.getBoundingClientRect();
    return { x: event.clientX - left, y: event.clientY - top };
  };
  const bringLens = (event: MouseEvent) => {
    input.pointer = toStage(event);
    input.movedAt = performance.now();
  };
  const release = () => {
    press = null;
    input.pressed = false;
    delete stage.dataset.dragging;
  };

  const listeners = {
    pointerdown(event: PointerEvent) {
      input.hovers = event.pointerType !== 'touch';
      dragged = false;
      if (event.button !== 0) return;
      press = { start: event.clientX, last: event.clientX };
      input.pressed = true;
    },
    pointermove(event: PointerEvent) {
      if (event.pointerType !== 'touch') {
        input.hovers = true;
        bringLens(event);
      }
      if (!press) return;
      // Released where no event could tell, as over a menu of the browser.
      if (event.buttons === 0) return release();
      if (!dragged && Math.abs(event.clientX - press.start) > DRAG_THRESHOLD) {
        dragged = true;
        stage.dataset.dragging = '';
        // Keeps the drag alive outside the stage, and takes the click away from the link under it.
        stage.setPointerCapture(event.pointerId);
      }
      if (dragged) spin.drag(event.clientX - press.last);
      press.last = event.clientX;
    },
    pointerleave(event: PointerEvent) {
      if (event.pointerType !== 'touch') input.pointer = null;
    },
    click(event: MouseEvent) {
      // A click from the keyboard has no detail, and never belongs to a drag.
      if (dragged && event.detail > 0) {
        // Firefox still sends the click of a drag to the link where it started.
        event.preventDefault();
        return;
      }
      // On touch there is no hover, so a tap also brings the lens.
      if (event.detail > 0) bringLens(event);
      onClick(toStage(event), event);
    },
  };
  for (const [name, listener] of Object.entries(listeners)) {
    stage.addEventListener(name, listener as EventListener, { signal });
  }
  // On the window, because a press that began here can end over the header.
  addEventListener('pointerup', release, { signal });
  addEventListener('pointercancel', release, { signal });
  return input;
}
