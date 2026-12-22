import type { Scene } from './scene';
import { mixPoses, type VisiblePose } from './staged';

/** Everything the stage shows in one frame. */
export type Picture = { scene: Scene; poses: VisiblePose[] };

const DURATION = 900;
/**
 * Screens of scroll in one frame that count as a jump. From one project to the next there is exactly 1, and a hard
 * turn of the wheel can reach 0.8. Flying on the wheel would leave sheets moving under a pointer that wants to press.
 */
const JUMP = 0.9;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const between = (from: number, to: number, amount: number) => from + (to - from) * amount;
/** Starts and ends slowly. */
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10);

/** What appears waits for what disappears, so two texts are never on top of each other. */
const swap = (from: number, to: number, t: number) =>
  to > from ? between(from, to, clamp((t - 0.55) / 0.45)) : between(from, to, clamp(t / 0.3));

/** The picture at a moment of the flight, from 0 to 1. */
function blend(from: Picture, to: Picture, t: number): Picture {
  const [a, b] = [from.scene, to.scene];
  const list = (name: 'reveal' | 'text', mix: (from: number, to: number) => number) =>
    b[name].map((value, i) => mix(a[name][i] ?? 0, value));
  return {
    scene: {
      staged: between(a.staged, b.staged, ease(t)),
      focus: b.focus,
      intro: swap(a.intro, b.intro, t),
      // The pen starts while the sheet is still arriving, and finishes with it in place.
      reveal: list('reveal', (start, end) =>
        between(start, end, end > start ? clamp((t - 0.35) / 0.65) : clamp(t * 3)),
      ),
      text: list('text', (start, end) => swap(start, end, t)),
    },
    poses: to.poses.map((pose, i) => {
      const start = from.poses[i] ?? pose;
      return {
        ...mixPoses(start, pose, ease(t)),
        opacity: between(start.opacity, pose.opacity, clamp(t / 0.45)),
      };
    }),
  };
}

/**
 * Turns a jump into a direct flight. A link to the last project would otherwise have to scroll over all the others,
 * and anything that stopped it on the way would leave the visitor on the wrong one.
 *
 * The page is already in the right place when the flight starts. Only the picture takes its time, going from what
 * was on screen straight to what should be.
 */
export function createFlight() {
  let last: { scroll: number; picture: Picture } | null = null;
  let from: Picture | null = null;
  let start = 0;
  return {
    /** The picture to show, given the one that belongs to this scroll position. `restart` flies without a jump. */
    frame(now: number, scroll: number, picture: Picture, restart = false): Picture {
      if (last && (restart || Math.abs(scroll - last.scroll) > JUMP)) {
        from = last.picture;
        start = now;
      }
      const t = (now - start) / DURATION;
      if (t >= 1) from = null;
      const shown = from ? blend(from, picture, t) : picture;
      last = { scroll, picture: shown };
      return shown;
    },
  };
}
