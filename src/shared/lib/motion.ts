import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/** Asked at the moment of use, because the visitor can change the setting while the page is open. */
export const prefersReducedMotion = () => matchMedia(QUERY).matches;

const subscribe = (listener: () => void) => {
  const query = matchMedia(QUERY);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

/** Follows the reduced motion setting. The prerendered page assumes it is on, so nothing depends on motion. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, prefersReducedMotion, () => true);
