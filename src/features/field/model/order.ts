/** Puts one item in the first place, and the one that was there in its place. */
export function bringForward<T>(list: readonly T[], item: T): T[] {
  const from = list.indexOf(item);
  const [first] = list;
  if (from < 1 || first === undefined) return [...list];
  const swapped = [...list];
  swapped[0] = item;
  swapped[from] = first;
  return swapped;
}
