/** A frame this long, in seconds, means under 20 images per second. The loop never reports a longer one. */
const SLOW_FRAME = 0.05;
/** How many frames are watched, and how many of them have to be slow. */
const TRIAL = { frames: 60, slow: 36 };

/**
 * Watches the first frames of a demonstration that plays by itself. It answers `true` once, when the device cannot
 * keep up. Later slow frames are only a busy moment, and nothing is taken away from someone who is watching.
 */
export function createTrial(): (step: number) => boolean {
  let [frames, slow] = [0, 0];
  return (step) => {
    if (frames >= TRIAL.frames || slow >= TRIAL.slow) return false;
    frames++;
    if (step >= SLOW_FRAME) slow++;
    return slow >= TRIAL.slow;
  };
}
