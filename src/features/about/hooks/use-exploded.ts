import { type PointerEvent, type RefObject, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/shared/lib/motion';
import { LAYERS } from '../model/about-text';
import { cornerOf, placeOf, sceneAt } from '../model/exploded';

/** Where the list is beside the screen and both stay in place. The style asks the same question. */
const BESIDE = '(width >= 1024px) and (height >= 700px)';
/** Degrees that the screen turns for each pixel, and how much of it opens. */
const TURN = 0.12;
const PULL = 1 / 420;

const clamp = (value: number, least = 0, most = 1) => Math.min(most, Math.max(least, value));

/**
 * Takes the first screen apart with the scroll, and lets the visitor pull it. The same place of the scroll always shows
 * the same picture, and what a drag adds is lost when the scene goes away. Without movement it is apart from the start,
 * which is also how the page arrives.
 */
export function useExploded(scene: RefObject<HTMLElement | null>) {
  const [layer, setLayer] = useState(-1);
  const reducedMotion = useReducedMotion();
  const drag = useRef({
    pull: 0,
    turn: 0,
    from: null as null | { x: number; y: number; pull: number; turn: number },
  });
  const paint = useRef(() => {});

  useEffect(() => {
    const root = scene.current;
    const view = root?.querySelector<HTMLElement>('.exploded-view');
    const solid = root?.querySelector<HTMLElement>('.exploded-solid');
    if (!root || !view || !solid) return;
    const beside = matchMedia(BESIDE);
    const names = [...root.querySelectorAll<HTMLElement>('.exploded-list h2')];
    const wires = [...root.querySelectorAll<HTMLElement>('.exploded-wire')];
    /** Where the line of each name leaves the list, from the middle of the drawing, and the width of a layer. */
    let ends: { x: number; y: number }[] = [];
    let width = 0;

    const draw = () => {
      const box = root.getBoundingClientRect();
      const held = drag.current;
      if (box.bottom < 0 || box.top > innerHeight) Object.assign(held, { pull: 0, turn: 0 });
      let open = 1;
      let next = -1;
      if (beside.matches && !reducedMotion) {
        ({ open, layer: next } = sceneAt(clamp(-box.top / (box.height - innerHeight))));
      } else {
        // The one that is being read: the last whose name went past the middle of what is left below the drawing.
        const line = innerHeight * 0.75;
        next = names.findLastIndex((name) => name.getBoundingClientRect().top < line);
        // The drawing is near the top of the page, so the first steps of the scroll open it.
        if (!reducedMotion) open = clamp(scrollY / (innerHeight * 0.3));
        if (open < 0.5) next = -1;
      }
      open = clamp(open + held.pull);
      solid.style.setProperty('--open', `${open}`);
      solid.style.setProperty('--turn', `${held.turn}`);
      root.style.setProperty('--wired', `${clamp((open - 0.5) * 2)}`);
      for (const [i, wire] of wires.entries()) {
        const end = ends[i];
        if (!end) continue;
        const corner = cornerOf(i, { open, turn: held.turn });
        const [x, y] = [corner.x * width - end.x, corner.y * width - end.y];
        wire.style.transform = `translate(${end.x}px, ${end.y}px) rotate(${Math.atan2(y, x)}rad) scaleX(${Math.hypot(x, y)})`;
      }
      setLayer(next);
    };
    const measure = () => {
      const middle = view.getBoundingClientRect();
      width = solid.offsetWidth;
      ends = names.map((name) => {
        const label = name.getBoundingClientRect();
        return {
          x: label.right - middle.left - middle.width / 2,
          y: label.top + label.height / 2 - middle.top - middle.height / 2,
        };
      });
      draw();
    };
    paint.current = draw;
    addEventListener('scroll', draw, { passive: true });
    const resize = new ResizeObserver(measure);
    resize.observe(view);
    // The names get wider when their font arrives.
    document.fonts.ready?.then(measure);
    return () => {
      removeEventListener('scroll', draw);
      resize.disconnect();
      paint.current = () => {};
      for (const name of ['--open', '--turn']) solid.style.removeProperty(name);
      root.style.removeProperty('--wired');
    };
  }, [scene, reducedMotion]);

  const release = () => {
    drag.current.from = null;
  };

  return {
    /** Position in `LAYERS` of the one that is speaking, or -1. */
    layer,
    /** Takes the visitor to the place of the scroll where a layer speaks. */
    show(chosen: number) {
      const root = scene.current;
      if (!root) return;
      const { top, height } = root.getBoundingClientRect();
      scrollTo({
        top: top + scrollY + placeOf(chosen) * (height - innerHeight),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    drag: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (event.button !== 0) return;
        const { pull, turn } = drag.current;
        drag.current.from = { x: event.clientX, y: event.clientY, pull, turn };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const { from } = drag.current;
        if (!from) return;
        drag.current.turn = clamp(from.turn - (event.clientX - from.x) * TURN, -40, 40);
        drag.current.pull = clamp(from.pull + (from.y - event.clientY) * PULL, -1, 1);
        paint.current();
      },
      onPointerUp: release,
      onPointerCancel: release,
    },
    layers: LAYERS,
  };
}
