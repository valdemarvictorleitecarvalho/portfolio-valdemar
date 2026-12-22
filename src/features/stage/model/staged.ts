import type { StageGeometry } from './orbit';
import type { Pose } from './projection';

export type VisiblePose = Pose & { opacity: number };

/** What decides the place of a sheet on stage: its role, and whether it is a phone screen or a wide one. */
export type SheetShape = { kind: 'main' | 'detail'; width: number; height: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Pose of a sheet when its project is on stage. `distance` is how far the project is from the middle:
 * 0 is the current one, 1 the next and -1 the previous.
 */
export function stagedPose(
  { kind, width, height }: SheetShape,
  distance: number,
  stage: StageGeometry,
): VisiblePose {
  const { width: w, height: h, narrow } = stage;
  const upright = height > width;
  // The previous project leaves early, because it goes over the corner of the text.
  const opacity = distance < 0 ? clamp(1.35 + distance * 1.7) : clamp(1.9 - distance * 1.3);

  if (kind === 'main') {
    const shownWidth = narrow ? w * 0.86 : Math.min(w * 0.56, h * 1.02);
    const shownHeight = h * (narrow ? 0.52 : 0.72);
    return {
      x: distance * w * 0.82 + (narrow ? 0 : w * 0.13),
      y: h * (narrow ? -0.16 : -0.05),
      z: -Math.abs(distance) * 260,
      turn: -distance * 40 - (narrow ? 0 : 7),
      roll: 0,
      scale: upright ? shownHeight / height : shownWidth / width,
      opacity,
    };
  }

  const beside = upright ? w * 0.36 : -w * 0.29;
  return {
    x: distance * w * 1.25 + (narrow ? w * 0.2 : beside),
    y: h * (narrow ? -0.3 : upright ? -0.02 : -0.2),
    z: -Math.abs(distance) * 120 - 40,
    turn: (upright ? -24 : 20) - distance * 30,
    roll: upright ? 0 : -3,
    scale: upright ? (h * (narrow ? 0.3 : 0.56)) / height : narrow ? 0.2 : 0.62 * Math.min(w / 1440, h / 900),
    opacity,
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
    scale: mix('scale'),
    opacity: mix('opacity'),
  };
}
