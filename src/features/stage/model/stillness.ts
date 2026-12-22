import { useSyncExternalStore } from 'react';
import { readPreference, savePreference } from '@/shared/lib/storage';

const KEY = 'stage';
const listeners = new Set<() => void>();
let still: boolean | undefined;

/** Whether the visitor stopped what moves by itself: the slow turn of the orbit and the flicker of the face. */
export function isStill(): boolean {
  still ??= readPreference(KEY) === 'still';
  return still;
}

/** Stops or resumes the movement in both scenes, and remembers it. */
export function toggleStillness(): void {
  still = !isStill();
  savePreference(KEY, still ? 'still' : 'moving');
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useStillness = () => useSyncExternalStore(subscribe, isStill, () => false);
