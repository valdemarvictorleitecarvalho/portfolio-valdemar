import { clamp } from '@/shared/lib/math';
import type { SheetPose, StageGeometry } from './orbit';

/** A sheet also fades, which the orbit alone does not say. */
export type VisiblePose = SheetPose & { opacity: number };

/** What decides the place of a sheet on stage. */
export type SheetShape = {
  /** Its place among the screens of the project. The first one is the large one. */
  slot: number;
  /** Whether it is a phone screen. */
  upright: boolean;
  /** Width divided by height. */
  ratio: number;
};

/**
 * A place on stage. `x`, `y` and `size` are fractions of the stage. The size is the width of a wide screen,
 * or the height of a phone screen, because that is the side that runs out of room first.
 */
type Place = { x: number; y: number; size: number; turn: number; roll?: number; z?: number };

/** The large screen stays right of the text. The others go above the text, or over the far side of the large one. */
const PLACES: Record<'desktop' | 'narrow' | 'lying', Record<'wide' | 'upright', Place[]>> = {
  desktop: {
    wide: [
      { x: 0.13, y: -0.05, size: 0.56, turn: -7 },
      { x: -0.29, y: -0.22, size: 0.235, turn: 20, roll: -3 },
      { x: 0.36, y: 0.3, size: 0.225, turn: -14, roll: 2, z: 40 },
    ],
    upright: [
      { x: 0, y: -0.02, size: 0.76, turn: 5 },
      { x: 0.215, y: 0.02, size: 0.6, turn: -16 },
      { x: 0.375, y: 0.05, size: 0.5, turn: -24 },
      { x: -0.2, y: -0.21, size: 0.4, turn: 22, roll: -2 },
    ],
  },
  lying: {
    wide: [
      { x: 0.25, y: 0.02, size: 0.46, turn: -5 },
      { x: 0.37, y: -0.27, size: 0.2, turn: -12, roll: 2, z: -60 },
      { x: 0.37, y: 0.31, size: 0.2, turn: -10, roll: -2, z: 40 },
    ],
    upright: [
      { x: 0.2, y: 0.05, size: 0.72, turn: 0 },
      { x: 0.33, y: 0.07, size: 0.58, turn: -18, z: -60 },
      { x: 0.42, y: 0.09, size: 0.48, turn: -24, z: -90 },
      { x: 0.08, y: 0.1, size: 0.5, turn: 16, z: -90 },
    ],
  },
  narrow: {
    wide: [
      { x: 0, y: -0.16, size: 0.86, turn: 0 },
      { x: 0.22, y: -0.31, size: 0.42, turn: -12, roll: 2, z: -60 },
      { x: -0.2, y: -0.02, size: 0.42, turn: 10, roll: -2, z: 40 },
    ],
    upright: [
      { x: 0, y: -0.17, size: 0.5, turn: 0 },
      { x: 0.31, y: -0.15, size: 0.36, turn: -24, z: -60 },
      { x: -0.31, y: -0.15, size: 0.36, turn: 24, z: -60 },
    ],
  },
};

/**
 * Pose of a sheet when its project is on stage. `distance` is how far the project is from the middle:
 * 0 is the current one, 1 the next and -1 the previous.
 */
export function stagedPose(
  { slot, upright, ratio }: SheetShape,
  distance: number,
  stage: StageGeometry,
): VisiblePose {
  const { width, height, narrow, lying } = stage;
  const standing = narrow ? 'narrow' : 'desktop';
  const places = PLACES[lying ? 'lying' : standing][upright ? 'upright' : 'wide'];
  // A screen without a place of its own waits behind the last one.
  const place = places[slot] ?? places[places.length - 1];
  if (!place) throw new Error('The stage has no places');
  const main = slot === 0;

  // The previous project leaves early, because it goes over the corner of the text.
  const near = distance < 0 ? clamp(1.35 + distance * 1.7) : clamp(1.9 - distance * 1.3);
  // On a wide but short window the height is what runs out.
  const tallest = place.size * height * (lying ? 3 : 1.82);
  const wideWidth = Math.min(place.size * width, narrow && !lying ? width : tallest);
  return {
    x: place.x * width + distance * width * (main ? 0.82 : 1.25),
    y: place.y * height,
    z: (place.z ?? 0) - Math.abs(distance) * (main ? 260 : 120),
    turn: place.turn - distance * (main ? 40 : 30),
    roll: place.roll ?? 0,
    width: upright ? place.size * height * ratio : wideWidth,
    opacity: slot < places.length ? near : 0,
  };
}

/** A pose between two others, from 0 to 1. */
export function mixPoses(from: VisiblePose, to: VisiblePose, amount: number): VisiblePose {
  const mix = (name: keyof VisiblePose) => from[name] + (to[name] - from[name]) * amount;
  return {
    x: mix('x'),
    y: mix('y'),
    z: mix('z'),
    turn: mix('turn'),
    roll: mix('roll'),
    width: mix('width'),
    opacity: mix('opacity'),
  };
}
