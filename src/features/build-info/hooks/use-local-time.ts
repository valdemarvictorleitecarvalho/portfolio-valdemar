import { useSyncExternalStore } from 'react';
import { owner } from '@/config/site';

const CHECK_EVERY = 1000;

/** The first format takes long on a phone, so nobody asks for the time until the browser has nothing else to do. */
let awake = false;
/** Runs a task when the browser is free. Returns how to give up on it. */
function whenIdle(task: () => void): () => void {
  if (!('requestIdleCallback' in window)) {
    const timer = setTimeout(task, 200);
    return () => clearTimeout(timer);
  }
  const handle = requestIdleCallback(task);
  return () => cancelIdleCallback(handle);
}

const subscribe = (listener: () => void) => {
  const giveUp = whenIdle(() => {
    awake = true;
    listener();
  });
  const timer = setInterval(listener, CHECK_EVERY);
  return () => {
    giveUp();
    clearInterval(timer);
  };
};

/** Kept, because React reads the time more than once for each render. */
const formats = new Map<string, Intl.DateTimeFormat>();
function formatOf(lang: string) {
  const known = formats.get(lang);
  if (known) return known;
  const format = new Intl.DateTimeFormat(lang, { timeStyle: 'short', timeZone: owner.timeZone });
  formats.set(lang, format);
  return format;
}

/**
 * The time where the owner lives, in the format of a language. React only renders when the text changes, once a minute.
 * It is null in the prerendered page, where any time would be wrong.
 */
export function useLocalTime(lang: string): string | null {
  const read = () => {
    if (!awake) return null;
    // Some browsers put a narrow space before AM and PM.
    return formatOf(lang).format(Date.now()).replace(/\s/g, ' ');
  };
  return useSyncExternalStore(subscribe, read, () => null);
}
