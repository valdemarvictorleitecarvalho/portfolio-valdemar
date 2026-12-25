import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { portrait } from '@/config/portrait';
import { createFace, type Face, type Writing } from '@/features/portrait';
import { currentTheme, subscribeToTheme } from '@/features/theme';
import { smoothstep } from '@/shared/lib/math';
import { watchPixelRatio } from '@/shared/lib/pixel-ratio';
import { type Area, project } from '@/shared/lib/projection';
import { runWhileVisible } from '@/shared/lib/visible-loop';
import { createFlight } from '../model/flight';
import { listenToStage } from '../model/input';
import { follow, lensTarget, type Point } from '../model/lens';
import { createSpin, orbitOrder, orbitPose, stageGeometry } from '../model/orbit';
import { clearOf, sceneAt } from '../model/scene';
import {
  angleInOrbit,
  areaOf,
  areaOfPose,
  drawOrbit,
  findSheets,
  LENS_RADIUS,
  placeSheet,
  type SheetView,
  sheetUnder,
  warmUp,
} from '../model/sheet-view';
import { mixPoses, stagedPose } from '../model/staged';
import { isStill } from '../model/stillness';

const ASSEMBLY_TIME = 1200;
/** Seconds the lens takes to cover most of the way to the pointer, and back to its rest. */
const LENS_TIME = { following: 0.08, resting: 0.22, fading: 0.08 };
/** Milliseconds between checks of what is under a pointer that stands still while the stage moves. */
const HOVER_CHECK = 60;

/** The face assembles once per visit, not every time the visitor comes back to the home. */
let assembled = false;

/** Fades an element. A transparent one does not take clicks, but the keyboard and screen readers still find it. */
const fade = (element: HTMLElement | SVGElement, opacity: number) => {
  element.style.opacity = `${opacity}`;
  element.style.pointerEvents = opacity > 0.6 ? 'auto' : 'none';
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
    const { signal } = listeners;
    const cleanups = [() => listeners.abort()];
    const all = <T extends HTMLElement | SVGElement>(name: string) => [...root.querySelectorAll<T>(name)];

    createFace(canvas).then((created) => {
      // A new face starts in characters, whatever the last one was writing.
      setWriting('characters');
      if (signal.aborted) return created.dispose();
      face.current = created;

      const [ring] = all<SVGSVGElement>('.stage-lens');
      const [name] = all<HTMLElement>('.stage-name');
      const [solidName] = all<HTMLElement>('.stage-name-solid');
      const intro = all<HTMLElement>('[data-intro]');
      const orbit = all<SVGSVGElement>('.stage-orbit');
      const texts = all<HTMLElement>('[data-project-text]');
      const sheets = findSheets(root);
      const screensOf = (index: number) => sheets.filter((sheet) => sheet.project === index).length;

      const box = { left: 0, top: 0, size: 0, nameTop: 0 };
      let geometry = stageGeometry(root.clientWidth, root.clientHeight);
      let places: { project: number; screen: number }[] = [];
      let words: Area | null = null;
      const stageWidthOf = ({ upright, ratio }: SheetView, slot = 0) =>
        stagedPose({ slot, upright, ratio }, 0, geometry).width;
      const measure = () => {
        Object.assign(box, { left: canvas.offsetLeft, top: canvas.offsetTop, size: canvas.clientWidth });
        box.nameTop = name?.offsetTop ?? 0;
        geometry = stageGeometry(root.clientWidth, root.clientHeight);
        places = orbitOrder(texts.map((_, i) => Math.min(screensOf(i), geometry.screensInOrbit)));
        words = areaOf(intro[0], root);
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
        watchPixelRatio(measure),
        () => created.dispose(),
      );
      measure();
      if (reducedMotion) {
        root.dataset.ready = '';
        return;
      }

      const spin = createSpin();
      const flight = createFlight();
      /** Screen in the large place of each project. Choosing another one swaps them. */
      const lead = texts.map(() => 0);
      const slotOf = ({ project: owner, screen }: SheetView) =>
        (screen - (lead[owner] ?? 0) + screensOf(owner)) % screensOf(owner);
      let staged = 0;
      let focus = 0;
      let swapped = false;

      const onHead = ({ x, y }: Point) => staged < 0.1 && created.covers({ x: x - box.left, y: y - box.top });
      const sheetAt = (point: Point) => sheetUnder(root, sheets, point, onHead);

      const input = listenToStage(root, {
        spin,
        signal,
        canHold: (at) => onHead(at) && !sheetAt(at),
        onClick(at, event) {
          // With a key held the visitor asks the browser for something else, such as a new tab.
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          const target = event.target as Element;
          const sheet = sheets.find(({ root: element }) => element.contains(target));
          const story = target.closest('[data-story]');
          if (story) {
            // The page of the project starts with the same screen, so the browser moves one into the other.
            const owner = texts.findIndex((text) => text.contains(story));
            const main = sheets.find((candidate) => candidate.project === owner && slotOf(candidate) === 0);
            // Only one element can have the name, or the browser gives the transition up.
            for (const { root: element } of sheets) element.style.removeProperty('view-transition-name');
            main?.root.style.setProperty('view-transition-name', 'project-screen');
            return;
          }
          // The keyboard only reaches links that go where they say.
          if (event.detail === 0 || (!sheet && target.closest('a, button'))) return;
          if (onHead(at) && !sheetAt(at)) {
            event.preventDefault();
            retype({ x: at.x - box.left, y: at.y - box.top });
          } else if (sheet && staged > 0.5 && sheet.project === Math.round(focus)) {
            const link = texts[sheet.project]?.querySelector<HTMLElement>('[data-story]');
            if (slotOf(sheet) > 0) {
              event.preventDefault();
              lead[sheet.project] = sheet.screen;
              swapped = true;
            } else if (link) {
              // The large screen opens the page of the project, when there is one.
              event.preventDefault();
              link.click();
            }
          }
        },
      });

      // The keyboard can reach a project that is not on stage yet, so the page goes to it.
      root.addEventListener(
        'focusin',
        ({ target }) => {
          const owner = (target as Element).closest<HTMLElement>('[data-project]');
          const index = Number(owner?.dataset.project);
          const inText = owner?.hasAttribute('data-project-text');
          if (!owner || (!inText && staged < 0.5) || (staged > 0.5 && index === Math.round(focus))) return;
          path.querySelectorAll('.stage-stop')[index]?.scrollIntoView();
        },
        { signal },
      );

      const fromMiddle = ({ x, y }: Point) => ({ x: x + geometry.width / 2, y: y + geometry.height / 2 });
      let start: number | undefined;
      let at: Point | undefined;
      let lensStrength = 1;
      let hover: { checked: number; moved: number; sheet: SheetView | undefined } = {
        checked: 0,
        moved: 0,
        sheet: undefined,
      };

      const stop = runWhileVisible(root, (now, step) => {
        start ??= now;
        const assembly = assembled ? 1 : Math.min(1, (now - start) / ASSEMBLY_TIME);
        if (assembly === 1 && root.dataset.ready === undefined) {
          assembled = true;
          root.dataset.ready = '';
          warmUp(sheets, (sheet) => stageWidthOf(sheet, slotOf(sheet)), signal);
        }

        // Reads first, writes later: mixing them would make the browser lay out the page twice.
        const scroll = Math.max(0, -path.getBoundingClientRect().top / geometry.height);
        const { pointer, movedAt, pressed } = input;
        if (!pointer) hover.sheet = undefined;
        else if (movedAt !== hover.moved || now - hover.checked > HOVER_CHECK) {
          hover = { checked: now, moved: movedAt, sheet: sheetAt(pointer) };
        }

        const focused =
          staged < 0.5 ? sheets.find(({ root: element }) => element.matches(':focus-visible')) : undefined;
        spin.advance(step, {
          paused: isStill() || Boolean((input.hovers ? hover.sheet : undefined) ?? focused),
          held: pressed,
        });

        const live = sceneAt(scroll, texts.length);
        const inFront: boolean[] = [];
        const poses = sheets.map((sheet, i) => {
          const { angle, placed } = angleInOrbit(places, sheet, spin.angle);
          const { inFront: front, ...orbiting } = orbitPose(angle, sheet.upright, geometry);
          inFront[i] = front;
          // A sheet fades before it covers the introduction, unless the keyboard is on it.
          const clear = words && sheet !== focused ? clearOf(words, areaOfPose(orbiting, sheet.ratio)) : 1;
          const shape = { slot: slotOf(sheet), upright: sheet.upright, ratio: sheet.ratio };
          // Sheets leave the orbit one after the other.
          const amount = smoothstep(live.staged * 1.15 - (i / sheets.length) * 0.15);
          return mixPoses(
            { ...orbiting, opacity: placed ? clear : 0 },
            stagedPose(shape, sheet.project - live.focus, geometry),
            amount,
          );
        });
        const shown = flight.frame(now, scroll, { scene: live, poses }, swapped);
        swapped = false;
        ({ staged, focus } = shown.scene);

        const rest = {
          x: box.left + box.size * portrait.focus.x,
          y: box.top + box.size * portrait.focus.y,
        };
        const chosen = focused && shown.poses[sheets.indexOf(focused)];
        const target = chosen
          ? { ...fromMiddle(project({ ...chosen, scale: 1 }, { x: 0, y: 0 })), resting: false }
          : lensTarget({ pointer, idleFor: input.held ? 0 : (now - movedAt) / 1000, rest });
        const time = target.resting ? LENS_TIME.resting : LENS_TIME.following;
        at ??= rest;
        at = { x: follow(at.x, target.x, step, time), y: follow(at.y, target.y, step, time) };
        // On stage the lens only makes sense over a screen.
        const useful = staged < 0.45 || Boolean(hover.sheet);
        lensStrength = follow(lensStrength, useful ? 1 : 0, step, LENS_TIME.fading);
        const radius = box.size * LENS_RADIUS * lensStrength;

        const lens = { x: at.x - geometry.width / 2, y: at.y - geometry.height / 2 };
        sheets.forEach((sheet, i) => {
          const pose = shown.poses[i];
          if (!pose) return;
          placeSheet(sheet, {
            pose,
            slot: slotOf(sheet),
            inFront: inFront[i] ?? false,
            onStage: live.staged > 0.5,
            orbitWidth: geometry.sheetWidth[sheet.upright ? 'upright' : 'wide'],
            stageWidth: stageWidthOf(sheet, slotOf(sheet)),
            lens,
            radius,
            reveal: shown.scene.reveal[sheet.project] ?? 0,
          });
        });
        texts.forEach((text, i) => {
          fade(text, shown.scene.text[i] ?? 0);
        });
        for (const element of intro) fade(element, shown.scene.intro);
        for (const half of orbit) half.style.opacity = `${Math.max(0, 1 - staged * 2)}`;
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
            still: isStill(),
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
