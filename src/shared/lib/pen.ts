import { type RefObject, useEffect } from 'react';
import { useReducedMotion } from './motion';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Where on the screen the pen draws, as a fraction of its height. Above it everything is finished. */
const NIB = 0.72;

/** How much of a tall element is above the pen, from 0 to 1. */
export const drawnDown = (top: number, height: number, viewport: number) =>
  clamp((viewport * NIB - top) / height);

/** How far the pen has gone across an element. It starts as the element enters and ends once most of it is in view. */
export const drawnAcross = (top: number, height: number, viewport: number) =>
  clamp((viewport * 0.92 - top) / Math.min(height, viewport * 0.6));

type Pen = {
  element: HTMLElement;
  drawn: typeof drawnDown;
  paint: (amount: number) => void;
  last: number;
};

const pens = new Set<Pen>();

/** Measures every drawing before it changes any. Mixing the two would make the browser calculate the page each time. */
function drawAll() {
  const amounts = [...pens].map((pen) => {
    const { top, height } = pen.element.getBoundingClientRect();
    return { pen, amount: Math.round(pen.drawn(top, height, innerHeight) * 1000) / 1000 };
  });
  for (const { pen, amount } of amounts) {
    if (amount === pen.last) continue;
    pen.last = amount;
    pen.paint(amount);
  }
}

/**
 * Ties the red pen to the scroll. `paint` receives how much of the element is drawn, from 0 to 1, and writes it to
 * the parts that move. It returns how to leave the drawing finished, which is also how the page arrives: without
 * JavaScript or with reduced motion the pen never runs.
 */
export function usePen(
  element: RefObject<HTMLElement | null>,
  drawn: typeof drawnDown,
  start: (element: HTMLElement) => { paint: (amount: number) => void; finish: () => void },
): void {
  const reducedMotion = useReducedMotion();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `start` only finds the parts, which never change
  useEffect(() => {
    const target = element.current;
    if (!target || reducedMotion) return;
    const { paint, finish } = start(target);
    const pen: Pen = { element: target, drawn, paint, last: -1 };
    // Browsers send one scroll event per frame, so one listener serves every drawing and there is no loop.
    if (!pens.size) addEventListener('scroll', drawAll, { passive: true });
    pens.add(pen);
    const resize = new ResizeObserver(drawAll);
    resize.observe(target);
    return () => {
      resize.disconnect();
      pens.delete(pen);
      if (!pens.size) removeEventListener('scroll', drawAll);
      finish();
    };
  }, [element, drawn, reducedMotion]);
}
