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

/**
 * Ties the red pen to the scroll: writes how much of an element is drawn in its `--pen` property, from 0 to 1.
 * CSS decides what that means. Without JavaScript or with reduced motion the property is absent, which must mean
 * finished.
 */
export function usePen(
  element: RefObject<HTMLElement | null>,
  drawn: typeof drawnDown | typeof drawnAcross,
): void {
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const target = element.current;
    if (!target || reducedMotion) return;
    let last = -1;
    const draw = () => {
      const { top, height } = target.getBoundingClientRect();
      const pen = Math.round(drawn(top, height, innerHeight) * 1000) / 1000;
      if (pen === last) return;
      last = pen;
      target.style.setProperty('--pen', `${pen}`);
      target.toggleAttribute('data-drawing', pen > 0 && pen < 1);
    };
    // Browsers send one scroll event per frame, so the pen needs no loop of its own.
    addEventListener('scroll', draw, { passive: true });
    const resize = new ResizeObserver(draw);
    resize.observe(target);
    draw();
    return () => {
      removeEventListener('scroll', draw);
      resize.disconnect();
      target.style.removeProperty('--pen');
      target.removeAttribute('data-drawing');
    };
  }, [element, drawn, reducedMotion]);
}
