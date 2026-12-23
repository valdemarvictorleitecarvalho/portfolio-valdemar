/** Puts one item in the first place, and the one that was there in its place. */
export function bringForward<T>(list: readonly T[], item: T): T[] {
  const from = list.indexOf(item);
  const [first] = list;
  if (from < 1 || first === undefined) return [...list];
  return list.map((other, i) => (i === 0 ? item : i === from ? first : other));
}
