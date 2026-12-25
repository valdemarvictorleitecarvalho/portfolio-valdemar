import { locales } from '@/config/locales';
import { fill, useLocale } from '@/features/i18n';
import type { BuildInfo } from '../model/build-info';
import { useLocalTime } from './use-local-time';

/** The two sentences about the page: the build it came from, and the time where I am. */
export function useBuildNote({ commit, date }: BuildInfo) {
  const { locale, messages } = useLocale();
  const time = useLocalTime(locales[locale].lang);
  return {
    built: fill(messages.build.built, { commit, date }),
    clock: time && fill(messages.build.clock, { time }),
  };
}
