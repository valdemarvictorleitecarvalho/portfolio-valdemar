import { type MouseEvent, type PointerEvent, useRef } from 'react';

/** Movement that separates a drag from a click, in pixels. */
const SLOP = 5;

type Drag = { x: number; y: number; from: string; moved: boolean };

/**
 * Lets a mouse or a pen carry an element. A finger does not, because the same movement scrolls the page, and touching
 * is enough there. `drop` receives where it was left, and says nothing about where the element goes next: the caller
 * puts it back or somewhere else with `transform`.
 */
export function useDrag(drop: (element: HTMLElement, x: number, y: number) => void) {
  const drag = useRef<Drag | null>(null);
  /** The browser sends a click after a drag, and that one is not a choice. */
  const dropped = useRef(false);

  const end = (event: PointerEvent<HTMLElement>) => {
    const { current } = drag;
    drag.current = null;
    if (!current?.moved) return;
    const element = event.currentTarget;
    delete element.dataset.held;
    dropped.current = event.type === 'pointerup';
    drop(element, event.clientX, event.clientY);
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      dropped.current = false;
      if (event.pointerType === 'touch' || event.button !== 0) return;
      // From the first moment, because a fast movement leaves the element before it starts to follow.
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        from: event.currentTarget.style.transform,
        moved: false,
      };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const { current } = drag;
      if (!current) return;
      const [x, y] = [event.clientX - current.x, event.clientY - current.y];
      if (!current.moved && Math.hypot(x, y) < SLOP) return;
      const element = event.currentTarget;
      if (!current.moved) {
        current.moved = true;
        element.dataset.held = '';
      }
      element.style.transform = `translate(${x}px, ${y}px) ${current.from}`;
    },
    onPointerUp: end,
    onPointerCancel: end,
    onClickCapture(event: MouseEvent) {
      if (!dropped.current) return;
      dropped.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
