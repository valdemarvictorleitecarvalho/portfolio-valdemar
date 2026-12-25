import { useSyncExternalStore } from 'react';
import { isStill, subscribeToStillness } from '../model/stillness';

/** Whether the movement is stopped, for a component that shows it. */
export const useStillness = () => useSyncExternalStore(subscribeToStillness, isStill, () => false);
