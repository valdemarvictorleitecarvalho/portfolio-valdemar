import { useSyncExternalStore } from 'react';
import { owner } from '@/config/site';
import { type Month, monthOf } from '../model/timeline';

const never = () => () => {};

/**
 * The month it is now. The page is built once and read for years, so the browser counts for itself. The month of the
 * build is what shows before it does, and without JavaScript.
 */
export const useToday = (built: Month) =>
  useSyncExternalStore(
    never,
    () => monthOf(new Date(), owner.timeZone),
    () => built,
  );
