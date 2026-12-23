import { useSyncExternalStore } from 'react';
import type { Layout } from '../model/scene';

/** The same limit as `--breakpoint-tablet`, where the cover changes its frame. */
const QUERY = '(width < 640px)';

const subscribe = (listener: () => void) => {
  const query = matchMedia(QUERY);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

/** How the stage is framed on this screen. */
export const useLayout = (): Layout =>
  useSyncExternalStore(
    subscribe,
    () => (matchMedia(QUERY).matches ? 'tall' : 'wide'),
    () => 'wide',
  );
