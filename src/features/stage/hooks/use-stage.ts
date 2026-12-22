import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { portrait } from '@/config/portrait';
import { createFace, type Face, type Writing } from '@/features/portrait';
import { currentTheme, subscribeToTheme } from '@/features/theme';
import { useReducedMotion } from '@/shared/lib/motion';
import { runWhileVisible } from '@/shared/lib/visible-loop';
import { follow, lensTarget, type Point } from '../model/lens';

const ASSEMBLY_TIME = 1200;
/** Seconds the lens takes to cover most of the way to the pointer, and back to its rest. */
const LENS_TIME = { following: 0.08, resting: 0.22 };
/** Radius of the lens as a fraction of the face. */
const LENS_RADIUS = 0.125;

/** The face assembles once per visit, not every time the visitor comes back to the home. */
let assembled = false;

type StageElements = {
  stage: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  lens: RefObject<SVGSVGElement | null>;
  solidName: RefObject<HTMLElement | null>;
};

/**
 * Runs the stage: one loop that moves the lens and draws the face.
 *
 * Everything that changes per frame is written straight to the elements, so React does not render while
 * the pointer moves. With reduced motion there is no loop, only a still face.
 */
export function useStage({ stage, canvas, lens, solidName }: StageElements) {
  const reducedMotion = useReducedMotion();
  const face = useRef<Face | null>(null);
  const [writing, setWriting] = useState<Writing>('characters');

  const retype = useCallback(
    (from?: Point) => {
      const element = canvas.current;
      if (!face.current || !element) return;
      const middle = { x: element.clientWidth / 2, y: element.clientHeight / 2 };
      setWriting(face.current.retype(from ?? middle));
    },
    [canvas],
  );

  useEffect(() => {
    const [root, picture, ring, solid] = [stage.current, canvas.current, lens.current, solidName.current];
    if (!root || !picture || !ring || !solid) return;
    const cleanups: (() => void)[] = [];
    let cancelled = false;

    createFace(picture).then((created) => {
      if (cancelled) return created.dispose();
      face.current = created;

      const box = { left: 0, top: 0, size: 0, nameTop: 0 };
      const measure = () => {
        box.left = picture.offsetLeft;
        box.top = picture.offsetTop;
        box.size = picture.clientWidth;
        box.nameTop = solid.parentElement?.offsetTop ?? 0;
        ring.style.setProperty('--radius', `${box.size * LENS_RADIUS}px`);
        created.prepare(currentTheme());
        if (reducedMotion) created.drawStill();
      };
      const resize = new ResizeObserver(measure);
      resize.observe(picture);
      cleanups.push(
        () => resize.disconnect(),
        subscribeToTheme(measure),
        () => created.dispose(),
      );
      measure();
      if (reducedMotion) {
        root.dataset.ready = '';
        return;
      }

      let pointer: Point | null = null;
      let movedAt = 0;
      const toStage = (event: PointerEvent): Point => {
        const { left, top } = root.getBoundingClientRect();
        return { x: event.clientX - left, y: event.clientY - top };
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        pointer = toStage(event);
        movedAt = performance.now();
      };
      const onLeave = (event: PointerEvent) => {
        if (event.pointerType !== 'touch') pointer = null;
      };
      const onClick = (event: MouseEvent) => {
        if ((event.target as Element).closest('a, button')) return;
        const point = toStage(event as PointerEvent);
        // On touch there is no hover, so a tap also brings the lens.
        pointer = point;
        movedAt = performance.now();
        const inFace = { x: point.x - box.left, y: point.y - box.top };
        const onHead = inFace.x > box.size * 0.15 && inFace.x < box.size * 0.85 && inFace.y > 0;
        if (onHead) retype(inFace);
      };
      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerleave', onLeave);
      root.addEventListener('click', onClick);
      cleanups.push(() => {
        root.removeEventListener('pointermove', onMove);
        root.removeEventListener('pointerleave', onLeave);
        root.removeEventListener('click', onClick);
      });

      let start: number | undefined;
      let at: Point | undefined;
      const stop = runWhileVisible(root, (now, step) => {
        start ??= now;
        const assembly = assembled ? 1 : Math.min(1, (now - start) / ASSEMBLY_TIME);
        if (assembly === 1 && root.dataset.ready === undefined) {
          assembled = true;
          root.dataset.ready = '';
        }

        const rest = {
          x: box.left + box.size * portrait.focus.x,
          y: box.top + box.size * portrait.focus.y,
        };
        const target = lensTarget({ pointer, idleFor: (now - movedAt) / 1000, rest });
        const time = target.resting ? LENS_TIME.resting : LENS_TIME.following;
        at ??= rest;
        at = { x: follow(at.x, target.x, step, time), y: follow(at.y, target.y, step, time) };
        const radius = box.size * LENS_RADIUS;

        ring.style.transform = `translate(${at.x}px, ${at.y}px)`;
        solid.style.clipPath = `circle(${radius}px at ${at.x}px ${at.y - box.nameTop}px)`;
        created.draw({ now, assembly, lens: { x: at.x - box.left, y: at.y - box.top, radius } });
      });
      cleanups.push(stop);
    });

    return () => {
      cancelled = true;
      face.current = null;
      delete root.dataset.ready;
      for (const cleanup of cleanups) cleanup();
    };
  }, [stage, canvas, lens, solidName, reducedMotion, retype]);

  return { writing, retype };
}
