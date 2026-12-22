import type { Point } from './lens';
import { type OrbitPose, orbitPath, type StageGeometry } from './orbit';
import { lensOnSheet, transformOf } from './projection';

/** Layers of the stage. The head is between the two halves of the orbit. */
const LAYER = { behind: '2', before: '5' };

/** The elements of a sheet that change on every frame. */
export type SheetView = { root: HTMLElement; real: HTMLElement; width: number; height: number };

/** Finds the sheets of a stage in document order, which is also their order in the orbit. */
export function findSheets(stage: HTMLElement): SheetView[] {
  return [...stage.querySelectorAll<HTMLElement>('[data-sheet]')].flatMap((root) => {
    const real = root.querySelector<HTMLElement>('.sheet-real');
    return real ? [{ root, real, width: root.offsetWidth, height: root.offsetHeight }] : [];
  });
}

/** Moves a sheet and opens the lens on it. Positions are in pixels from the middle of the stage. */
export function placeSheet(
  { root, real, width, height }: SheetView,
  pose: OrbitPose,
  lens: Point,
  radius: number,
) {
  root.style.transform = transformOf(pose);
  root.style.zIndex = pose.inFront ? LAYER.before : LAYER.behind;
  root.style.visibility = 'visible';
  const { x, y, radiusX, radiusY } = lensOnSheet(pose, lens, radius);
  real.style.clipPath = `ellipse(${radiusX}px ${radiusY}px at ${x + width / 2}px ${y + height / 2}px)`;
}

/** Draws the path of the orbit for the current size of the stage. */
export function drawOrbit(stage: HTMLElement, geometry: StageGeometry) {
  for (const half of ['back', 'front'] as const) {
    stage.querySelector(`[data-orbit="${half}"] path`)?.setAttribute('d', orbitPath(geometry, half));
  }
}
