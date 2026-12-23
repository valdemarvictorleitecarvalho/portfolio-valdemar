/** A place in two dimensions, in pixels. */
export type Point = { x: number; y: number };

/** Distance from the viewer to the stage, in pixels. Smaller values exaggerate the depth. */
const PERSPECTIVE = 1400;

/** Position of a sheet in space: pixels from the middle of the stage, and degrees. */
export type Pose = { x: number; y: number; z: number; turn: number; roll: number; scale: number };

/** The pose as a CSS transform. `project` does the same calculation in numbers. */
export const transformOf = ({ x, y, z, turn, roll, scale }: Pose) =>
  `perspective(${PERSPECTIVE}px) translate3d(${x}px, ${y}px, ${z}px) rotateY(${turn}deg) rotateZ(${roll}deg) scale(${scale})`;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** The 3 by 3 matrix that takes a point of a flat sheet to the screen, row by row. */
function matrixOf({ x, y, z, turn, roll, scale }: Pose) {
  const [sinTurn, cosTurn] = [Math.sin(radians(turn)), Math.cos(radians(turn))];
  const [sinRoll, cosRoll] = [Math.sin(radians(roll)), Math.cos(radians(roll))];
  return [
    [scale * cosRoll * cosTurn, -scale * sinRoll * cosTurn, x],
    [scale * sinRoll, scale * cosRoll, y],
    [
      (scale * cosRoll * sinTurn) / PERSPECTIVE,
      (-scale * sinRoll * sinTurn) / PERSPECTIVE,
      1 - z / PERSPECTIVE,
    ],
  ] as const;
}

/** Where a point of the sheet, from its centre, appears on the screen, from the middle of the stage. */
export function project(pose: Pose, { x, y }: Point): Point {
  const [[a, b, c], [d, e, f], [g, h, i]] = matrixOf(pose);
  const depth = g * x + h * y + i;
  return { x: (a * x + b * y + c) / depth, y: (d * x + e * y + f) / depth };
}

/** The opposite of `project`: which point of the sheet is under a point of the screen. */
export function unproject(pose: Pose, { x, y }: Point): Point {
  const [[a, b, c], [d, e, f], [g, h, i]] = matrixOf(pose);
  const depth = (d * h - e * g) * x + (b * g - a * h) * y + (a * e - b * d);
  return {
    x: ((e * i - f * h) * x + (c * h - b * i) * y + (b * f - c * e)) / depth,
    y: ((f * g - d * i) * x + (a * i - c * g) * y + (c * d - a * f)) / depth,
  };
}

/** The lens seen from the sheet: an ellipse there looks like a circle on the screen. */
export function lensOnSheet(pose: Pose, centre: Point, radius: number) {
  const middle = unproject(pose, centre);
  const side = unproject(pose, { x: centre.x + radius, y: centre.y });
  const above = unproject(pose, { x: centre.x, y: centre.y + radius });
  return { ...middle, radiusX: Math.abs(side.x - middle.x), radiusY: Math.abs(above.y - middle.y) };
}

/** Whether any part of the lens is over the sheet, both measured from the middle of the sheet. */
export const lensTouches = (
  { x, y, radiusX, radiusY }: ReturnType<typeof lensOnSheet>,
  width: number,
  height: number,
) => Math.abs(x) < width / 2 + radiusX && Math.abs(y) < height / 2 + radiusY;

/** A rectangle on the stage, by its middle and half of each side. */
export type Area = { x: number; y: number; halfWidth: number; halfHeight: number };

/** The upright rectangle around a sheet as it appears on the screen. */
export function areaOnScreen(pose: Pose, width: number, height: number): Area {
  const corners = [-1, 1].flatMap((side) =>
    [-1, 1].map((end) => project(pose, { x: (side * width) / 2, y: (end * height) / 2 })),
  );
  const [xs, ys] = [corners.map(({ x }) => x), corners.map(({ y }) => y)];
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    halfWidth: (right - left) / 2,
    halfHeight: (bottom - top) / 2,
  };
}
