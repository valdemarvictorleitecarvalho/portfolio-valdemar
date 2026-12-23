import { type RefObject, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { firstInVisit } from '@/shared/lib/storage';
import { runWhileVisible } from '@/shared/lib/visible-loop';
import { type Clock, createClock, type View } from '../model/clock';
import { atRest, isOver, type Score, toggle } from '../model/player';

/** Part of the stage, or of the window when it is smaller, that has to be in view before it plays by itself. */
const IN_VIEW = 0.6;
/** A frame this long, in seconds, means under 20 images per second. The loop never reports a longer one. */
const SLOW_FRAME = 0.05;
/** Slow frames, out of the first ones, that show that the device cannot keep up. */
const TRIAL = { frames: 60, slow: 36 };

const savesData = () => Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

/** Waits for every image to be ready to paint, so no state of the app appears late. */
function useImages(addresses: readonly string[]): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let gone = false;
    const images = addresses.map((address) => {
      const image = new Image();
      image.src = address;
      // A picture that arrived is enough. Decoding it before it is needed only avoids a late frame.
      return image.decode().catch((error) => {
        if (!image.naturalWidth) throw error;
      });
    });
    Promise.all(images).then(
      () => !gone && setReady(true),
      // Without one of them the demonstration would have a hole, so the cover stays.
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [addresses]);
  return ready;
}

/**
 * Runs the clock of a demonstration: only while the stage is on the screen, by itself once per visit, and never by
 * itself again on a device that cannot keep up.
 */
export function usePlayer(
  score: Score,
  stage: RefObject<HTMLElement | null>,
  images: readonly string[],
  key: string,
): { clock: Clock; view: View; ready: boolean } {
  const clock = useMemo(() => createClock(score), [score]);
  const view = useSyncExternalStore(clock.subscribe, clock.view, clock.view);
  const ready = useImages(images);

  useEffect(() => {
    const element = stage.current;
    if (!ready || !element) return;
    let trial: { frames: number; slow: number } | undefined;

    const stop = runWhileVisible(element, (_, step) => {
      const moment = clock.get();
      if (trial && moment.playing && moment.driver === 'pointer') {
        trial.frames++;
        if (step >= SLOW_FRAME) trial.slow++;
        if (trial.slow >= TRIAL.slow) {
          trial = undefined;
          clock.change(() => atRest(score));
        } else if (trial.frames >= TRIAL.frames) trial = undefined;
      }
      clock.tick(step);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        const needed = Math.min(entry.boundingClientRect.height, innerHeight) * IN_VIEW;
        if (entry.intersectionRect.height < needed) return;
        observer.disconnect();
        // The visitor may already be using it.
        if (!isOver(score, clock.get()) || savesData() || !firstInVisit(`demo-${key}`)) return;
        trial = { frames: 0, slow: 0 };
        clock.change((moment) => toggle(score, moment));
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    observer.observe(element);
    return () => {
      stop();
      observer.disconnect();
    };
  }, [ready, clock, score, stage, key]);

  return { clock, view, ready };
}
