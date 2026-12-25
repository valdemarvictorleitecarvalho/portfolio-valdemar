import type { Point } from '@/shared/lib/projection';
import { boxAround, cornersOf, type Layout } from './scene';
import type { Rect } from './states';

/** Size of the app in its own pixels, for the projects that are used on a computer. */
export const APP = { width: 1280, height: 800 };

/** Space that the window of the app leaves for the explanations. */
export type Margin = { left: number; top: number; bottom: number };
/** Middle of what is in the window, in pixels of the app, and how much closer it is. */
export type Camera = { x: number; y: number; zoom: number };

/** The stage has the shape of the cover of the page, so one can take the place of the other. */
export const SIZE = { wide: { width: 1104, height: 690 }, tall: { width: 358, height: 420 } };

/** The whole app, as on the cover. On a phone the cover is closer, and shows the first half of the screen. */
export const COVER: Record<Layout, Camera> = {
  wide: { x: 640, y: 400, zoom: 1104 / 1280 },
  tall: { x: 179 / 0.525, y: 400, zoom: 0.525 },
};
/** The window takes the whole stage, as at the start and before leaving. */
export const NO_MARGIN: Margin = { left: 0, top: 0, bottom: 0 };

type Tracks = { margin: (now: number) => Margin; camera: (now: number) => Camera };

/** The window of an app on the stage, and the camera that looks into it. */
export type AppWindow = ReturnType<typeof createWindow>;

/** Joins how the window opens and how the camera moves, and says where any point of the app is on the stage. */
export function createWindow(tracks: Record<Layout, Tracks>) {
  const frameAt = (layout: Layout, now: number) => {
    const { width, height } = SIZE[layout];
    const margin = tracks[layout].margin(now);
    const middle = {
      x: margin.left + (width - margin.left) / 2,
      y: margin.top + (height - margin.top - margin.bottom) / 2,
    };
    return { margin, middle, camera: tracks[layout].camera(now) };
  };
  const toStage = (layout: Layout, now: number, { x, y }: Point): Point => {
    const { middle, camera } = frameAt(layout, now);
    return { x: middle.x + (x - camera.x) * camera.zoom, y: middle.y + (y - camera.y) * camera.zoom };
  };
  /** The box of a place of the app on the stage. */
  const placeOnStage = (layout: Layout, now: number, rect: Rect): Rect =>
    boxAround(cornersOf(rect).map((corner) => toStage(layout, now, corner)));
  return { frameAt, toStage, placeOnStage };
}

/** Where the pointer presses and the camera looks: the centre of a rectangle. */
export const middleOf = ([x, y, width, height]: Rect): Point => ({ x: x + width / 2, y: y + height / 2 });
