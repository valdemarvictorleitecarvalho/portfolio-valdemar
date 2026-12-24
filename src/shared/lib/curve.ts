/**
 * A smooth curve through some points, in order. It never goes above or below two neighbours, so a line of glucose has
 * no peak that is not in the data (monotone cubic interpolation, with the slopes of Fritsch and Butland).
 */
export function smoothCurve(points: readonly (readonly [x: number, y: number])[]) {
  const pairs = points.slice(1).map((to, i) => {
    const [x, y] = points[i] ?? to;
    return { x, y, width: to[0] - x, endY: to[1], slope: (to[1] - y) / (to[0] - x) };
  });
  const slopes = points.map((_, i) => {
    const [before, after] = [pairs[i - 1]?.slope ?? 0, pairs[i]?.slope ?? 0];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  const [first, last] = [points[0] ?? [0, 0], points.at(-1) ?? [0, 0]];

  return (x: number): number => {
    if (x <= first[0]) return first[1];
    if (x >= last[0]) return last[1];
    const i = pairs.findLastIndex((pair) => pair.x <= x);
    const pair = pairs[i];
    if (!pair) return last[1];
    const t = (x - pair.x) / pair.width;
    const [t2, t3] = [t * t, t ** 3];
    return (
      (2 * t3 - 3 * t2 + 1) * pair.y +
      (t3 - 2 * t2 + t) * pair.width * (slopes[i] ?? 0) +
      (3 * t2 - 2 * t3) * pair.endY +
      (t3 - t2) * pair.width * (slopes[i + 1] ?? 0)
    );
  };
}
