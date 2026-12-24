/** A task of a plan, and what it waits for. */
export type Task = {
  id: string;
  track: 'A' | 'B';
  milestone: number;
  after: readonly string[];
  done: boolean;
};

/** Distance between two points, and how many fit side by side in one group of each drawing. */
const GAP = 26;
const ACROSS = { wide: 3, tall: 5 } as const;

/**
 * Places every task by its milestone and its track. A `wide` drawing goes from left to right, and a `tall` one goes
 * down, so that the points stay large enough to touch on a phone.
 */
export function graph(tasks: readonly Task[], shape: 'wide' | 'tall') {
  const across = ACROSS[shape];
  const counted = new Map<string, number>();
  const groups = tasks.map((task) => {
    const key = `${task.track}${task.milestone}`;
    const index = counted.get(key) ?? 0;
    counted.set(key, index + 1);
    return { task, index };
  });
  const milestones = Math.max(...tasks.map((task) => task.milestone));
  const rows = Math.ceil(Math.max(...counted.values()) / across);
  const group = (across + 1) * GAP;
  const track = (rows + 1) * GAP;

  const points = groups.map(({ task, index }) => {
    const side = (index % across) * GAP + GAP / 2;
    const down = Math.floor(index / across) * GAP + GAP / 2;
    const second = task.track === 'B';
    return shape === 'wide'
      ? { task, x: (task.milestone - 1) * group + side, y: (second ? track : 0) + down }
      : { task, x: (second ? group : 0) + side, y: (task.milestone - 1) * (rows + 0.5) * GAP + down };
  });

  return shape === 'wide'
    ? { points, width: milestones * group - GAP, height: track * 2 - GAP }
    : { points, width: group * 2 - GAP, height: milestones * (rows + 0.5) * GAP };
}
