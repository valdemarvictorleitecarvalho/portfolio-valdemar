import { useSyncExternalStore } from 'react';
import { owner } from '@/config/site';

const CHECK_EVERY = 1000;

const subscribe = (listener: () => void) => {
  const timer = setInterval(listener, CHECK_EVERY);
  return () => clearInterval(timer);
};

/**
 * The time where the owner lives, in the format of a language. React only renders when the text changes, once a minute.
 * It is null in the prerendered page, where any time would be wrong.
 */
export function useLocalTime(lang: string): string | null {
  const read = () =>
    new Intl.DateTimeFormat(lang, { timeStyle: 'short', timeZone: owner.timeZone })
      .format(Date.now())
      // Some browsers put a narrow space before AM and PM.
      .replace(/\s/g, ' ');
  return useSyncExternalStore(subscribe, read, () => null);
}
