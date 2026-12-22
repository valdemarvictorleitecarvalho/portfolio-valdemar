import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { portrait } from '@/config/portrait';
import { createFace, type Face, type Writing } from '@/features/portrait';
import { currentTheme, subscribeToTheme } from '@/features/theme';
import { runWhileVisible } from '@/shared/lib/visible-loop';
import { listenToStage } from '../model/input';
import { follow, lensTarget, type Point } from '../model/lens';
import { createSpin, orbitPose, stageGeometry } from '../model/orbit';
import { project } from '../model/projection';
import { sceneAt, smooth } from '../model/scene';
import { drawOrbit, findSheets, placeSheet } from '../model/sheet-view';
import { mixPoses, stagedPose } from '../model/staged';

const ASSEMBLY_TIME = 1200;
/** Seconds the lens takes to cover most of the way to the pointer, and back to its rest. */
const LENS_TIME = { following: 0.08, resting: 0.22, fading: 0.08 };
/** Radius of the lens as a fraction of the face. */
const LENS_RADIUS = 0.125;
/** Milliseconds between checks of what is under a pointer that does not move while the page scrolls. */
const HOVER_CHECK = 120;

/** The face assembles once per visit, not every time the visitor comes back to the home. */
let assembled = false;

/** Fades an element. A transparent one does not take clicks, but the keyboard and screen readers still find it. */
const fade = (element: HTMLElement | SVGElement | undefined, opacity: number) => {
  if (!element) return;
  element.style.opacity = `${opacity}`;
  element.style.pointerEvents = opacity > 0.6 ? '' : 'none';
};

type Options = {
  track: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLElement | null>;
  reducedMotion: boolean;
};

/**
 * Runs the stage: one loop that reads the scroll and the pointer, and places everything.
 *
 * Everything that changes per frame is written straight to the elements, so React does not render while
 * the pointer moves. With reduced motion there is no loop, only a still face.
 */
export function useStage({ track, stage, reducedMotion }: Options) {
  const face = useRef<Face | null>(null);
  const [writing, setWriting] = useState<Writing>('characters');

  const retype = useCallback((from?: Point) => {
    if (face.current) setWriting(face.current.retype(from));
  }, []);

  useEffect(() => {
    const [path, root] = [track.current, stage.current];
    const canvas = root?.querySelector<HTMLCanvasElement>('canvas');
    if (!path || !root || !canvas) return;
    const listeners = new AbortController();
    const cleanups = [() => listeners.abort()];
    const all = <T extends HTMLElement | SVGElement>(name: string) => [...root.querySelectorAll<T>(name)];

    createFace(canvas).then((created) => {
      if (listeners.signal.aborted) return created.dispose();
      face.current = created;

      const [ring] = all<SVGSVGElement>('.stage-lens');
      const [name] = all<HTMLElement>('.stage-name');
      const [solidName] = all<HTMLElement>('.stage-name-solid');
      const intro = all<HTMLElement>('[data-intro]');
      const orbit = all<SVGSVGElement>('.stage-orbit');
      const texts = all<HTMLElement>('[data-project-text]');
      const sheets = findSheets(root);

      const box = { left: 0, top: 0, size: 0, nameTop: 0 };
      let geometry = stageGeometry(root.clientWidth, root.clientHeight);
      const measure = () => {
        Object.assign(box, { left: canvas.offsetLeft, top: canvas.offsetTop, size: canvas.clientWidth });
        box.nameTop = name?.offsetTop ?? 0;
        geometry = stageGeometry(root.clientWidth, root.clientHeight);
        drawOrbit(root, geometry);
        ring?.style.setProperty('--radius', `${box.size * LENS_RADIUS}px`);
        created.prepare(currentTheme());
        if (reducedMotion) created.drawStill();
      };
      const resize = new ResizeObserver(measure);
      resize.observe(root);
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

      const spin = createSpin();
      let staged = 0;
      const input = listenToStage(root, {
        spin,
        signal: listeners.signal,
        onClick({ x, y }) {
          const inFace = { x: x - box.left, y: y - box.top };
          const onHead = inFace.x > box.size * 0.15 && inFace.x < box.size * 0.85 && inFace.y > 0;
          if (onHead && staged < 0.1) retype(inFace);
        },
      });

      // The keyboard can reach a project that is not on stage yet, so the page goes to it.
      root.addEventListener(
        'focusin',
        ({ target }) => {
          const owner = (target as Element).closest<HTMLElement>('[data-project]');
          const inText = owner?.hasAttribute('data-project-text');
          if (!owner || (!inText && staged < 0.5)) return;
          path.querySelectorAll('.stage-stop')[Number(owner.dataset.project)]?.scrollIntoView();
        },
        { signal: listeners.signal },
      );

      const fromMiddle = ({ x, y }: Point) => ({ x: x + geometry.width / 2, y: y + geometry.height / 2 });
      let start: number | undefined;
      let at: Point | undefined;
      let lensStrength = 1;
      let hover = { checked: 0, sheet: false };

      const stop = runWhileVisible(root, (now, step) => {
        start ??= now;
        const assembly = assembled ? 1 : Math.min(1, (now - start) / ASSEMBLY_TIME);
        if (assembly === 1 && root.dataset.ready === undefined) {
          assembled = true;
          root.dataset.ready = '';
        }

        // Reads first, writes later: mixing them would make the browser lay out the page twice.
        const scroll = Math.max(0, -path.getBoundingClientRect().top / geometry.height);
        const { pointer } = input;
        if (!pointer) hover = { checked: 0, sheet: false };
        else if (now - hover.checked > HOVER_CHECK) {
          const under = document.elementFromPoint(pointer.x, pointer.y + root.getBoundingClientRect().top);
          hover = { checked: now, sheet: Boolean(under?.closest('.sheet')) };
        }

        const scene = sceneAt(scroll, texts.length);
        staged = scene.staged;
        const focused =
          staged < 0.5 ? sheets.findIndex(({ root: sheet }) => sheet.matches(':focus-visible')) : -1;
        spin.advance(step, { paused: hover.sheet || focused !== -1, held: input.dragging });

        const placed = sheets.map((sheet, i) => {
          const { inFront, ...inOrbit } = orbitPose(spin.angle + (i / sheets.length) * Math.PI * 2, geometry);
          const onStage = stagedPose(sheet, sheet.project - scene.focus, geometry);
          // Sheets leave the orbit one after the other.
          const amount = smooth(staged * 1.15 - (i / sheets.length) * 0.15);
          return {
            inFront,
            onStage: amount > 0.5,
            pose: mixPoses({ ...inOrbit, opacity: 1 }, onStage, amount),
          };
        });

        const rest = {
          x: box.left + box.size * portrait.focus.x,
          y: box.top + box.size * portrait.focus.y,
        };
        const chosen = placed[focused];
        const target = chosen
          ? { ...fromMiddle(project(chosen.pose, { x: 0, y: 0 })), resting: false }
          : lensTarget({ pointer, idleFor: (now - input.movedAt) / 1000, rest });
        const time = target.resting ? LENS_TIME.resting : LENS_TIME.following;
        at ??= rest;
        at = { x: follow(at.x, target.x, step, time), y: follow(at.y, target.y, step, time) };
        // On stage the lens only makes sense over a screen.
        lensStrength = follow(lensStrength, staged < 0.45 || hover.sheet ? 1 : 0, step, LENS_TIME.fading);
        const radius = box.size * LENS_RADIUS * lensStrength;

        const lens = { x: at.x - geometry.width / 2, y: at.y - geometry.height / 2 };
        sheets.forEach((sheet, i) => {
          const place = placed[i];
          if (place) placeSheet(sheet, { ...place, lens, radius, reveal: scene.reveal[sheet.project] ?? 0 });
        });
        texts.forEach((text, i) => {
          fade(text, scene.text[i] ?? 0);
        });
        for (const element of intro) fade(element, scene.intro);
        for (const half of orbit) fade(half, Math.max(0, 1 - staged * 2));
        if (ring) {
          ring.style.transform = `translate(${at.x}px, ${at.y}px)`;
          ring.style.opacity = `${assembly < 1 ? 0 : lensStrength}`;
        }

        const lift = staged * geometry.height * 0.3;
        if (name && solidName) {
          name.style.transform = `translateY(${-lift}px)`;
          name.style.opacity = `${Math.max(0, 1 - staged * 1.6)}`;
          solidName.style.clipPath = `circle(${radius}px at ${at.x}px ${at.y - box.nameTop + lift}px)`;
        }
        canvas.style.visibility = staged < 1 ? 'visible' : 'hidden';
        if (staged < 1) {
          created.draw({
            now,
            assembly,
            scatter: staged,
            lens: { x: at.x - box.left, y: at.y - box.top, radius },
          });
        }
      });
      cleanups.push(stop);
    });

    return () => {
      face.current = null;
      delete root.dataset.ready;
      for (const cleanup of cleanups) cleanup();
    };
  }, [track, stage, reducedMotion, retype]);

  return { writing, retype };
}
