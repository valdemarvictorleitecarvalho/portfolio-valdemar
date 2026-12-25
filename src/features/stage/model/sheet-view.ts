import { type Area, areaOnScreen, lensOnSheet, lensTouches, transformOf } from '@/shared/lib/projection';
import type { Point } from './lens';
import { orbitPath, type SheetPose, type StageGeometry } from './orbit';
import type { VisiblePose } from './staged';

/**
 * Layers of the stage. The head is between the two halves of the orbit, and what is on stage is above it.
 * The third wide screen lies over the large one, and phone screens stand one behind the other.
 */
const LAYER = { behind: 2, before: 5, wide: [7, 6, 8], upright: [8, 7, 6, 6] };
/** How much the magnifier enlarges a finished screen. */
const MAGNIFY = 1.9;
/** A sheet in front is larger than its nominal size, because it is closer to the viewer. */
const CLOSER = 1.15;
/** The lens over a sheet that it does not touch. Always the same, so the browser has nothing to paint again. */
const CLOSED = 'circle(0px)';

/** Radius of the lens as a fraction of the face. */
export const LENS_RADIUS = 0.125;

/** The elements of a sheet that change on every frame, and what never changes about it. */
export type SheetView = {
  root: HTMLElement;
  real: HTMLElement;
  image: HTMLImageElement;
  zoom: HTMLElement;
  zoomImage: HTMLImageElement;
  pen: HTMLElement;
  project: number;
  screen: number;
  ratio: number;
  upright: boolean;
  /** Width the browser paints the sheet at, in pixels. */
  layout: number;
};

/** One frame of a sheet. The lens is in pixels from the middle of the stage. */
export type SheetMoment = {
  pose: VisiblePose;
  slot: number;
  inFront: boolean;
  onStage: boolean;
  /** Width of the sheet in orbit, and in its place on stage. */
  orbitWidth: number;
  stageWidth: number;
  lens: Point;
  radius: number;
  /** How much of the drawing has become the real screen, from 0 to 1. */
  reveal: number;
};

/** Finds the sheets of a stage, in document order. */
export function findSheets(stage: HTMLElement): SheetView[] {
  return [...stage.querySelectorAll<HTMLElement>('.sheet')].flatMap((root) => {
    const [real, zoom, pen] = ['.sheet-real', '.sheet-zoom', '.sheet-pen'].map((name) =>
      root.querySelector<HTMLElement>(name),
    );
    const image = real?.querySelector('img');
    const zoomImage = zoom?.querySelector('img');
    if (!real || !zoom || !pen || !image || !zoomImage) return [];
    const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
    const { project, screen } = root.dataset;
    return [
      {
        root,
        real,
        image,
        zoom,
        zoomImage,
        pen,
        project: Number(project),
        screen: Number(screen),
        ratio,
        upright: ratio < 1,
        layout: 0,
      },
    ];
  });
}

/**
 * Paints the sheet at the size it is shown. A browser keeps moving elements as pictures, and enlarging a small
 * picture is what makes a screen blurry. The same width tells the browser which of the image files it needs.
 */
function paintAt(sheet: SheetView, width: number, large: boolean) {
  const layout = Math.ceil(width);
  if (sheet.layout === layout) return;
  sheet.layout = layout;
  sheet.root.style.setProperty('--sheet-width', `${layout}px`);
  sheet.root.dataset.size = large ? 'stage' : 'orbit';
  sheet.image.sizes = `${layout}px`;
}

/** Moves a sheet, and shows its drawing, its real screen or a part of each. */
export function placeSheet(sheet: SheetView, moment: SheetMoment) {
  const { root, real, zoom, zoomImage, pen, ratio, upright } = sheet;
  const { pose, slot, inFront, onStage, orbitWidth, stageWidth, lens, radius, reveal } = moment;
  const seen = pose.opacity > 0.01;
  // A sheet that is shrinking keeps its large picture until it is small enough.
  const target = onStage && seen ? stageWidth : orbitWidth * CLOSER;
  const width = pose.width > target * 1.1 ? Math.max(sheet.layout, target) : target;
  const large = width > orbitWidth * 1.3;
  paintAt(sheet, width, large);

  const placed = { ...pose, scale: pose.width / sheet.layout };
  // A link that cannot be seen must stay reachable by keyboard, so it is only transparent.
  root.style.opacity = `${pose.opacity}`;
  root.style.visibility = 'visible';
  root.style.pointerEvents = pose.opacity > 0.3 ? 'auto' : 'none';
  root.style.transform = transformOf(placed);
  const stageLayer = LAYER[upright ? 'upright' : 'wide'][slot] ?? LAYER.before;
  const orbitLayer = inFront ? LAYER.before : LAYER.behind;
  root.style.zIndex = `${onStage ? stageLayer : orbitLayer}`;

  const seenThrough = lensOnSheet(placed, lens, radius);
  const { x, y, radiusX, radiusY } = seenThrough;
  const centre = `${x + sheet.layout / 2}px ${y + sheet.layout / ratio / 2}px`;
  const opening = lensTouches(seenThrough, sheet.layout, sheet.layout / ratio)
    ? `ellipse(${radiusX}px ${radiusY}px at ${centre})`
    : CLOSED;
  const finished = reveal >= 1;
  const covered = reveal > 0 ? `inset(0 ${(1 - reveal) * 100}% 0 0)` : opening;
  real.style.clipPath = finished ? 'none' : covered;
  pen.style.opacity = reveal > 0 && !finished ? '1' : '0';
  pen.style.transform = `translateX(${reveal * sheet.layout}px)`;

  // Over a drawing the lens shows the real screen. Over a finished screen there is nothing to reveal, so it magnifies.
  const magnifying = finished && seen && radius > 1;
  zoom.style.visibility = magnifying ? 'visible' : 'hidden';
  if (!magnifying) return;
  const sizes = `${Math.ceil(sheet.layout * MAGNIFY)}px`;
  if (zoomImage.sizes !== sizes) {
    zoomImage.sizes = sizes;
    zoomImage.srcset = sheet.image.srcset;
  }
  zoom.style.clipPath = opening;
  zoomImage.style.transformOrigin = centre;
  zoomImage.style.transform = `scale(${MAGNIFY})`;
}

/** Downloads the large images before they are needed, one at a time and only when the browser has nothing to do. */
export function warmUp(
  sheets: readonly SheetView[],
  widthOf: (sheet: SheetView) => number,
  signal: AbortSignal,
) {
  const whenIdle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200));
  const waiting = [...sheets].sort((a, b) => a.screen - b.screen);
  const next = () => {
    const sheet = waiting.shift();
    if (!sheet || signal.aborted) return;
    const image = new Image();
    image.sizes = `${Math.ceil(widthOf(sheet))}px`;
    image.srcset = sheet.image.srcset;
    const drawing = new Image();
    drawing.src = sheet.root.dataset.drawing ?? '';
    Promise.allSettled([image.decode(), drawing.decode()]).then(() => whenIdle(next));
  };
  whenIdle(next);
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
  // From the chest to the right, away from the text in the corner. On a phone there is no text beside it.
  for (const line of note?.querySelectorAll('textPath') ?? []) {
    line.setAttribute('startOffset', narrow ? '50%' : '46%');
    line.setAttribute('text-anchor', narrow ? 'middle' : 'start');
  }
}

/** Where an element is on the stage, measured from its middle. */
export function areaOf(element: Element | null | undefined, stage: Element): Area | null {
  if (!element) return null;
  const [box, own] = [element.getBoundingClientRect(), stage.getBoundingClientRect()];
  return {
    x: box.left + box.width / 2 - own.left - own.width / 2,
    y: box.top + box.height / 2 - own.top - own.height / 2,
    halfWidth: box.width / 2,
    halfHeight: box.height / 2,
  };
}

/** The room that a sheet in a pose takes on the screen. */
export const areaOfPose = (pose: SheetPose, ratio: number): Area =>
  areaOnScreen({ ...pose, scale: 1 }, pose.width, pose.width / ratio);

/**
 * The sheet that the visitor sees at a point of the screen. One behind the head is not seen, even if the browser
 * finds it, since the face is drawn on a canvas between the two layers.
 */
export function sheetUnder(
  stage: HTMLElement,
  sheets: readonly SheetView[],
  point: Point,
  onHead: (point: Point) => boolean,
): SheetView | undefined {
  const element = document.elementFromPoint(point.x, point.y + stage.getBoundingClientRect().top);
  const found = sheets.find((sheet) => sheet.root.contains(element));
  const behind = found && Number(found.root.style.zIndex) === LAYER.behind;
  return behind && onHead(point) ? undefined : found;
}

/** Where a sheet is on the orbit, after it has turned `turned` radians, and whether it has a place there. */
export function angleInOrbit(
  places: readonly { project: number; screen: number }[],
  sheet: { project: number; screen: number },
  turned: number,
): { angle: number; placed: boolean } {
  const place = places.findIndex(
    ({ project, screen }) => project === sheet.project && screen === sheet.screen,
  );
  return { angle: turned + (Math.max(0, place) / places.length) * Math.PI * 2, placed: place !== -1 };
}
