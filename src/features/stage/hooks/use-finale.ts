import { type RefObject, useEffect } from 'react';
import { portrait } from '@/config/portrait';
import { createFace, type Face } from '@/features/portrait';
import { currentTheme, subscribeToTheme } from '@/features/theme';
import { runWhileVisible } from '@/shared/lib/visible-loop';
import { listenToStage } from '../model/input';
import { follow, lensTarget, type Point } from '../model/lens';
import { createSpin, orbitOrder, orbitPose, stageGeometry } from '../model/orbit';
import { type Area, clearOf, gathering } from '../model/scene';
import { drawOrbit, findSheets, placeSheet } from '../model/sheet-view';

const LENS_TIME = { following: 0.08, resting: 0.22 };
const LENS_RADIUS = 0.125;
const TILT = 17;

/**
 * Runs the closing scene: the characters that flew away at the start come back with the scroll, and the projects are
 * in orbit again, now finished. It is prepared only when the visitor gets close, so it costs nothing at the start.
 */
export function useFinale(stage: RefObject<HTMLElement | null>, reducedMotion: boolean) {
  useEffect(() => {
    const root = stage.current;
    const canvas = root?.querySelector('canvas');
    if (!root || !canvas) return;
    const listeners = new AbortController();
    const { signal } = listeners;
    const cleanups = [() => listeners.abort()];

    function start(root: HTMLElement, canvas: HTMLCanvasElement, face: Face) {
      const ring = root.querySelector<SVGSVGElement>('.stage-lens');
      const orbit = root.querySelectorAll<SVGSVGElement>('.stage-orbit');
      const sheets = findSheets(root);
      const projects = new Set(sheets.map(({ project }) => project)).size;
      const screensOf = (index: number) => sheets.filter((sheet) => sheet.project === index).length;

      const box = { left: 0, top: 0, size: 0 };
      let text: Area | null = null;
      let geometry = stageGeometry(root.clientWidth, root.clientHeight, TILT);
      let places: { project: number; screen: number }[] = [];
      const measure = () => {
        Object.assign(box, { left: canvas.offsetLeft, top: canvas.offsetTop, size: canvas.clientWidth });
        geometry = stageGeometry(root.clientWidth, root.clientHeight, TILT);
        // On a narrow screen the text is below the scene, and the function says that nothing touches it.
        const words = root.nextElementSibling?.getBoundingClientRect();
        const own = root.getBoundingClientRect();
        text = words
          ? {
              x: words.left + words.width / 2 - own.left - own.width / 2,
              y: words.top + words.height / 2 - own.top - own.height / 2,
              halfWidth: words.width / 2,
              halfHeight: words.height / 2,
            }
          : null;
        const screens = Array.from({ length: projects }, (_, i) =>
          Math.min(screensOf(i), geometry.screensInOrbit),
        );
        places = orbitOrder(screens);
        drawOrbit(root, geometry);
        ring?.style.setProperty('--radius', `${box.size * LENS_RADIUS}px`);
        face.prepare(currentTheme());
        if (reducedMotion) face.drawStill();
      };
      const resize = new ResizeObserver(measure);
      resize.observe(root);
      cleanups.push(() => resize.disconnect(), subscribeToTheme(measure));
      measure();
      root.dataset.ready = '';
      if (reducedMotion) return;

      const spin = createSpin(2.2);
      const onHead = ({ x, y }: Point) => face.covers({ x: x - box.left, y: y - box.top });
      const sheetAt = (point: Point) => {
        const element = document.elementFromPoint(point.x, point.y + root.getBoundingClientRect().top);
        const found = sheets.find((sheet) => sheet.root.contains(element));
        return found && Number(found.root.style.zIndex) < 3 && onHead(point) ? undefined : found;
      };
      const input = listenToStage(root, {
        spin,
        signal,
        onClick(at, event) {
          const target = event.target as Element;
          if (event.detail === 0 || !onHead(at) || sheetAt(at)) return;
          if (target.closest('a, button') && !target.closest('.sheet')) return;
          event.preventDefault();
          face.retype({ x: at.x - box.left, y: at.y - box.top });
        },
      });

      let at: Point | undefined;
      const stop = runWhileVisible(root, (now, step) => {
        const { scatter, orbiting } = gathering(root.getBoundingClientRect().top / innerHeight);
        const { pointer, movedAt, pressed } = input;
        spin.advance(step, { paused: Boolean(pointer && sheetAt(pointer)), held: pressed });

        const rest = {
          x: box.left + box.size * portrait.focus.x,
          y: box.top + box.size * portrait.focus.y,
        };
        const target = lensTarget({ pointer, idleFor: (now - movedAt) / 1000, rest });
        const time = target.resting ? LENS_TIME.resting : LENS_TIME.following;
        at ??= rest;
        at = { x: follow(at.x, target.x, step, time), y: follow(at.y, target.y, step, time) };
        const radius = box.size * LENS_RADIUS * orbiting;
        const lens = { x: at.x - geometry.width / 2, y: at.y - geometry.height / 2 };

        for (const sheet of sheets) {
          const place = places.findIndex(
            ({ project, screen }) => project === sheet.project && screen === sheet.screen,
          );
          const angle = spin.angle + (Math.max(0, place) / places.length) * Math.PI * 2;
          const { inFront, ...pose } = orbitPose(angle, sheet.upright, geometry);
          const width = geometry.sheetWidth[sheet.upright ? 'upright' : 'wide'];
          const own = {
            ...pose,
            halfWidth: pose.width / 2,
            halfHeight: pose.width / sheet.ratio / 2,
          };
          const clear = text ? clearOf(text, own) : 1;
          placeSheet(sheet, {
            pose: { ...pose, opacity: place === -1 ? 0 : orbiting * clear },
            slot: 0,
            inFront,
            onStage: false,
            orbitWidth: width,
            stageWidth: width,
            lens,
            radius,
            reveal: 1,
          });
        }
        for (const half of orbit) half.style.opacity = `${orbiting}`;
        if (ring) {
          ring.style.transform = `translate(${at.x}px, ${at.y}px)`;
          ring.style.opacity = `${orbiting}`;
        }
        face.draw({
          now,
          assembly: 1,
          scatter,
          lens: { x: at.x - box.left, y: at.y - box.top, radius },
        });
      });
      cleanups.push(stop);
    }

    // One screen before it is seen.
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        near.disconnect();
        createFace(canvas).then((face) => {
          cleanups.push(() => face.dispose());
          if (signal.aborted) face.dispose();
          else start(root, canvas, face);
        });
      },
      { rootMargin: '100% 0px' },
    );
    near.observe(root);
    cleanups.push(() => near.disconnect());

    return () => {
      delete root.dataset.ready;
      for (const cleanup of cleanups) cleanup();
    };
  }, [stage, reducedMotion]);
}
