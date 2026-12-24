/** Below this width the orbit is larger than the screen, so sheets come and go at the sides. */
const NARROW = 1024;
/** A narrow window at least this much wider than tall has no room above the text. */
const LYING = 1.3;
/** The path leans to one side, which leaves room for the text in the bottom left corner. */
const TILT = 8;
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
  narrow: boolean;
  /** Narrow and wider than tall, as a phone lying down. The text takes the left half. */
  lying: boolean;
  centreX: number;
  centreY: number;
  radiusX: number;
  radiusY: number;
  tilt: number;
  /** Width of a sheet in orbit, for wide screens and for phone screens. */
  sheetWidth: { wide: number; upright: number };
  /** Screens of each project in orbit. A narrow stage only has room for some. */
  screensInOrbit: number;
};

/** `tilt` is in degrees. The closing scene leans more, because its text is taller. */
export function stageGeometry(width: number, height: number, tilt = TILT): StageGeometry {
  const narrow = width < NARROW;
  const radiusX = narrow ? width * 0.62 : Math.min(width * 0.43, height * 0.86);
  const wide = narrow ? width * 0.27 : Math.min(width / 1440, height / 900) * 208;
  return {
    width,
    height,
    narrow,
    lying: narrow && width > height * LYING,
    centreX: width / 2,
    centreY: height * (narrow ? 0.47 : 0.555),
    radiusX,
    radiusY: narrow ? width * 0.2 : radiusX * 0.29,
    tilt: (tilt * Math.PI) / 180,
    sheetWidth: { wide, upright: wide * 0.52 },
    screensInOrbit: narrow ? 2 : Number.POSITIVE_INFINITY,
  };
}

/** Position of a sheet in space: pixels from the middle of the stage, degrees, and its width in pixels. */
export type SheetPose = { x: number; y: number; z: number; turn: number; roll: number; width: number };

/** A pose on the orbit. */
export type OrbitPose = SheetPose & { inFront: boolean };

/** Where a sheet is at an angle of the orbit. A quarter turn is the front, and a turn is 2π. */
export function orbitPose(angle: number, upright: boolean, geometry: StageGeometry): OrbitPose {
  const { width, height, centreX, centreY, radiusX, radiusY, tilt, sheetWidth } = geometry;
  const [side, front] = [Math.cos(angle), Math.sin(angle)];
  const [x, y] = [side * radiusX, front * radiusY];
  const inFront = front > 0;
  return {
    x: centreX - width / 2 + x * Math.cos(tilt) - y * Math.sin(tilt),
    y: centreY - height / 2 + x * Math.sin(tilt) + y * Math.cos(tilt),
    z: front * DEPTH,
    turn: side * (inFront ? TURN.front : TURN.back) * Math.min(1, Math.max(-1, front / SWING)),
    roll: ((tilt * 180) / Math.PI) * (1 - Math.abs(side) * 0.4),
    width: upright ? sheetWidth.upright : sheetWidth.wide,
    inFront,
  };
}

/** Places around the orbit, given how many screens each project has. The screens of a project are far apart. */
export function orbitOrder(screens: readonly number[]): { project: number; screen: number }[] {
  // Each project divides the whole circle by its own number of screens, starting a little after the one before.
  return screens
    .flatMap((count, project) =>
      Array.from({ length: count }, (_, screen) => ({
        project,
        screen,
        at: (screen + (project + 0.5) / screens.length) / count,
      })),
    )
    .sort((a, b) => a.at - b.at)
    .map(({ project, screen }) => ({ project, screen }));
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
/** A throw never glides past the next sheet, so what the visitor aims at is still there a moment later. */
const MAX_VELOCITY = 2.2;
/** How quickly a throw fades by itself, and when the pointer is on a sheet. */
const FRICTION = { free: 3.2, braking: 14 };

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
    /**
     * `held` is a finger or button down: nothing moves but the hand. `paused` stops the slow turn and brakes a
     * throw, because the pointer is on a sheet and the visitor may be about to choose it.
     */
    advance(step: number, { paused, held = false }: { paused: boolean; held?: boolean }) {
      if (held) {
        velocity *= Math.exp(-step * FRICTION.braking);
        return;
      }
      angle += (velocity + (paused ? 0 : CRUISE)) * step;
      velocity *= Math.exp(-step * (paused ? FRICTION.braking : FRICTION.free));
      // Otherwise it would creep forever.
      if (Math.abs(velocity) < 0.001) velocity = 0;
    },
  };
}
