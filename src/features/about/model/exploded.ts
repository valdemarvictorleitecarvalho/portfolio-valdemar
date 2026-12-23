import type { Point } from '@/shared/lib/projection';
import { LAYERS } from './about-text';

/** How the screen is seen once it is apart: degrees, and lengths as a part of the width of a layer. */
export const VIEW = {
  /** How much it lies down, and how much it turns. */
  tilt: 57,
  spin: -30,
  /** Size of the layers, together and apart. */
  whole: 1.1,
  apart: 0.72,
  /** From one layer to the next. */
  gap: 0.2,
  /** From the visitor to the screen. */
  distance: 3,
  /** Height of a layer. */
  height: 0.63,
};

/** How the visitor is holding the screen. `open` goes from 0, in one piece, to 1. */
export type Hold = { open: number /** Degrees added by dragging. */; turn: number };

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const part = (value: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Height of a layer over the middle one, once everything is apart. The first layer is the closest to the visitor. */
export const heightOf = (layer: number) => ((LAYERS.length - 1) / 2 - layer) * VIEW.gap;

/**
 * Where the upper left corner of a layer appears, from the middle of the drawing and in widths of a layer. It does in
 * numbers what the style does with `perspective`, so that the red lines find the layers without measuring them.
 */
export function cornerOf(layer: number, { open, turn }: Hold): Point {
  const [tilt, spin] = [radians(VIEW.tilt * open), radians(VIEW.spin * open + turn)];
  const scale = VIEW.whole + (VIEW.apart - VIEW.whole) * open;
  const [left, top, up] = [-scale / 2, (-VIEW.height * scale) / 2, heightOf(layer) * open];
  const across = left * Math.cos(spin) - top * Math.sin(spin);
  const down = left * Math.sin(spin) + top * Math.cos(spin);
  const near = down * Math.sin(tilt) + up * Math.cos(tilt);
  const closer = VIEW.distance / (VIEW.distance - near);
  return { x: across * closer, y: (down * Math.cos(tilt) - up * Math.sin(tilt)) * closer };
}

/** What the scroll shows, from 0 at the start of the scene to 1 at its end: how open it is, and which layer speaks. */
export function sceneAt(gone: number): { open: number; layer: number } {
  const open = smooth(part(gone, 0.06, 0.36));
  const layer = Math.min(LAYERS.length - 1, Math.floor(part(gone, 0.36, 1) * LAYERS.length));
  return { open, layer: open < 0.5 ? -1 : layer };
}

/** The place of the scroll where a layer speaks, in the same measure. */
export const placeOf = (layer: number) => 0.36 + ((layer + 0.5) / LAYERS.length) * 0.64;
