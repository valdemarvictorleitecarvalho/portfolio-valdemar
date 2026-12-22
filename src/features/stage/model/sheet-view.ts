import type { Point } from './lens';
import { orbitPath, type StageGeometry } from './orbit';
import { lensOnSheet, transformOf } from './projection';
import type { SheetShape, VisiblePose } from './staged';

/** Layers of the stage. The head is between the two halves of the orbit, and projects on stage are above it. */
const LAYER = { behind: '2', before: '5', detail: '6', main: '7' };

/** The elements of a sheet that change on every frame. */
export type SheetView = SheetShape & {
  root: HTMLElement;
  drawing: HTMLElement;
  real: HTMLElement;
  pen: HTMLElement;
  /** Position of its project in the list. */
  project: number;
};

/** One frame of a sheet. The lens is in pixels from the middle of the stage. */
export type SheetMoment = {
  pose: VisiblePose;
  inFront: boolean;
  onStage: boolean;
  lens: Point;
  radius: number;
  /** How much of the drawing has become the real screen, from 0 to 1. */
  reveal: number;
};

/** Finds the sheets of a stage in document order, which is also their order in the orbit. */
export function findSheets(stage: HTMLElement): SheetView[] {
  return [...stage.querySelectorAll<HTMLElement>('[data-sheet]')].flatMap((root) => {
    const [drawing, real, pen] = ['.sheet-drawing', '.sheet-real', '.sheet-pen'].map((name) =>
      root.querySelector<HTMLElement>(name),
    );
    if (!drawing || !real || !pen) return [];
    const kind = root.dataset.sheet === 'main' ? 'main' : 'detail';
    const project = Number(root.dataset.project);
    return [{ root, drawing, real, pen, kind, project, width: root.offsetWidth, height: root.offsetHeight }];
  });
}

/** Moves a sheet, and shows its drawing, its real screen or a part of each. */
export function placeSheet(sheet: SheetView, moment: SheetMoment) {
  const { root, drawing, real, pen, width, height, kind } = sheet;
  const { pose, inFront, onStage, lens, radius, reveal } = moment;
  const hidden = pose.opacity < 0.01;
  // A link that cannot be seen must stay reachable by keyboard, so it is only transparent.
  root.style.opacity = `${pose.opacity}`;
  root.style.visibility = 'visible';
  root.style.pointerEvents = hidden ? 'none' : '';
  root.style.transform = transformOf(pose);
  root.style.zIndex = onStage ? LAYER[kind] : inFront ? LAYER.before : LAYER.behind;

  const { x, y, radiusX, radiusY } = lensOnSheet(pose, lens, radius);
  const opening = `ellipse(${radiusX}px ${radiusY}px at ${x + width / 2}px ${y + height / 2}px)`;
  const finished = reveal >= 1;
  // On a finished screen the lens works backwards: it shows the drawing underneath.
  drawing.style.zIndex = finished ? '1' : '';
  drawing.style.clipPath = finished ? opening : 'none';
  real.style.clipPath = finished ? 'none' : reveal > 0 ? `inset(0 ${(1 - reveal) * 100}% 0 0)` : opening;
  pen.style.opacity = reveal > 0 && !finished ? '1' : '0';
  pen.style.transform = `translateX(${reveal * width}px)`;
}

/** Draws the path of the orbit for the current size of the stage. */
export function drawOrbit(stage: HTMLElement, geometry: StageGeometry) {
  for (const half of ['back', 'front'] as const) {
    stage.querySelector(`[data-orbit="${half}"] path`)?.setAttribute('d', orbitPath(geometry, half));
  }
  const { narrow, height } = geometry;
  const note = stage.querySelector('[data-orbit="note"]');
  note
    ?.querySelector('path')
    ?.setAttribute('d', orbitPath(geometry, 'front', height * (narrow ? 0.07 : 0.125)));
  // From the chest to the right, away from the text in the corner. On a narrow there is no text beside it.
  for (const line of note?.querySelectorAll('textPath') ?? []) {
    line.setAttribute('startOffset', narrow ? '50%' : '46%');
    line.setAttribute('text-anchor', narrow ? 'middle' : 'start');
  }
}
