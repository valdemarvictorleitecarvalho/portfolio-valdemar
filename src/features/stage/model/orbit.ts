import type { Pose } from './projection';

/** Below this width the orbit is larger than the screen, so sheets come and go at the sides. */
const PHONE_WIDTH = 640;
/** The path leans to one side, which leaves room for the text in the bottom left corner. */
const TILT = (8 * Math.PI) / 180;
/** How far sheets move towards the viewer in front, and away behind the head. */
const DEPTH = 160;
/** Most degrees a sheet turns to follow the curve. It turns the other way, and less, behind the head. */
const TURN = { front: 46, back: 37 };
/** Part of the depth in which a sheet swings from one turn to the other. */
const SWING = 0.35;

/** Measures of the stage that depend on the size of the screen. */
export type StageGeometry = {
  width: number;
  height: number;
  phone: boolean;
  centreX: number;
  centreY: number;
  radiusX: number;
  radiusY: number;
  tilt: number;
  /** Size of a sheet in orbit, relative to its real size. */
  sheetScale: number;
};

export function stageGeometry(width: number, height: number): StageGeometry {
  const phone = width < PHONE_WIDTH;
  const radiusX = phone ? width * 0.62 : Math.min(width * 0.43, height * 0.86);
  return {
    width,
    height,
    phone,
    centreX: width / 2,
    centreY: height * (phone ? 0.47 : 0.555),
    radiusX,
    radiusY: phone ? width * 0.2 : radiusX * 0.29,
    tilt: TILT,
    sheetScale: Math.min(width / 1440, height / 900) * (phone ? 0.5 : 0.36),
  };
}

/** A pose on the orbit, in pixels from the middle of the stage. */
export type OrbitPose = Pose & { inFront: boolean };

/** Where a sheet is at an angle of the orbit. A quarter turn is the front, and a turn is 2π. */
export function orbitPose(angle: number, geometry: StageGeometry): OrbitPose {
  const { width, height, centreX, centreY, radiusX, radiusY, tilt, sheetScale } = geometry;
  const [side, front] = [Math.cos(angle), Math.sin(angle)];
  const [x, y] = [side * radiusX, front * radiusY];
  const inFront = front > 0;
  return {
    x: centreX - width / 2 + x * Math.cos(tilt) - y * Math.sin(tilt),
    y: centreY - height / 2 + x * Math.sin(tilt) + y * Math.cos(tilt),
    z: front * DEPTH,
    turn: side * (inFront ? TURN.front : TURN.back) * Math.min(1, Math.max(-1, front / SWING)),
    roll: ((tilt * 180) / Math.PI) * (1 - Math.abs(side) * 0.4),
    scale: sheetScale,
    inFront,
  };
}

/** Outline of half of the orbit as an SVG path, optionally some pixels further out. */
export function orbitPath(geometry: StageGeometry, half: 'front' | 'back', offset = 0): string {
  const { centreX, centreY, radiusX, radiusY, tilt } = geometry;
  const [rx, ry] = [radiusX + offset, radiusY + offset];
  const end = (side: number) =>
    `${centreX + side * rx * Math.cos(tilt)} ${centreY + side * rx * Math.sin(tilt)}`;
  // Both halves go from left to right, so text along them is never upside down.
  return `M${end(-1)}A${rx} ${ry} ${(tilt * 180) / Math.PI} 0 ${half === 'back' ? 1 : 0} ${end(1)}`;
}

/** Radians per second when nobody touches it: one turn takes about 74 seconds. */
const CRUISE = 0.085;
const RADIANS_PER_PIXEL = 0.0042;
const MAX_VELOCITY = 4;
/** How quickly a push fades. */
const FRICTION = 2.4;

/** Turns the orbit by itself, by hand, and by the momentum the hand leaves. */
export function createSpin(angle = 0.5) {
  let velocity = 0;
  return {
    get angle() {
      return angle;
    },
    /** Moves with the pointer, in pixels. */
    drag(distance: number) {
      const turn = -distance * RADIANS_PER_PIXEL;
      angle += turn;
      // A pointer reports about 60 times a second.
      velocity = Math.min(MAX_VELOCITY, Math.max(-MAX_VELOCITY, turn * 60));
    },
    /** `held` keeps it under the hand, and `paused` only stops the slow turn. */
    advance(step: number, { paused, held = false }: { paused: boolean; held?: boolean }) {
      if (held) {
        velocity *= Math.exp(-step * 12);
        return;
      }
      angle += (velocity + (paused ? 0 : CRUISE)) * step;
      velocity *= Math.exp(-step * FRICTION);
    },
  };
}
