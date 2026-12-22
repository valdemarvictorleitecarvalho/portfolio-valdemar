import type { Point } from './lens';
import type { createSpin } from './orbit';

/** Pixels a press can move and still be a click. */
const DRAG_THRESHOLD = 6;

/** What the visitor is doing on the stage right now. */
export type StageInput = {
  pointer: Point | null;
  /** When the pointer last moved, in the clock of `performance.now()`. */
  movedAt: number;
  dragging: boolean;
};

/** Listens to the pointer: moving brings the lens, dragging spins the orbit and a click is passed on. */
export function listenToStage(
  stage: HTMLElement,
  {
    spin,
    onClick,
    signal,
  }: { spin: ReturnType<typeof createSpin>; onClick: (at: Point) => void; signal: AbortSignal },
): StageInput {
  const input: StageInput = { pointer: null, movedAt: 0, dragging: false };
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
    input.dragging = false;
    delete stage.dataset.dragging;
  };

  const listeners = {
    pointerdown(event: PointerEvent) {
      dragged = false;
      if (event.button === 0) press = { start: event.clientX, last: event.clientX };
    },
    pointermove(event: PointerEvent) {
      if (event.pointerType !== 'touch') bringLens(event);
      if (!press) return;
      if (!input.dragging && Math.abs(event.clientX - press.start) > DRAG_THRESHOLD) {
        input.dragging = true;
        dragged = true;
        stage.dataset.dragging = '';
        // Keeps the drag alive outside the stage, and takes the click away from the link under it.
        stage.setPointerCapture(event.pointerId);
      }
      if (input.dragging) spin.drag(event.clientX - press.last);
      press.last = event.clientX;
    },
    pointerup: release,
    pointercancel: release,
    pointerleave(event: PointerEvent) {
      if (event.pointerType !== 'touch') input.pointer = null;
    },
    click(event: MouseEvent) {
      if (dragged || (event.target as Element).closest('a, button')) return;
      // On touch there is no hover, so a tap also brings the lens.
      bringLens(event);
      onClick(toStage(event));
    },
  };
  for (const [name, listener] of Object.entries(listeners)) {
    stage.addEventListener(name, listener as EventListener, { signal });
  }
  return input;
}
