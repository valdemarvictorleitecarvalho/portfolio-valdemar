import { Fragment } from 'react';
import { locales } from '@/config/locales';
import { fill, useLocale } from '@/features/i18n';
import type { BuildInfo } from '../model/build-info';
import { useLocalTime } from '../model/use-local-time';

/** The two sentences about the page: the build it came from, and the time where I am. */
export function useBuildNote({ commit, date }: BuildInfo) {
  const { locale, messages } = useLocale();
  const time = useLocalTime(locales[locale].lang);
  return {
    built: fill(messages.build.built, { commit, date }),
    clock: time && fill(messages.build.clock, { time }),
  };
}

/** The build note as text, with a link to the commit. */
export function BuildNote({ build }: { build: BuildInfo }) {
  const { built, clock } = useBuildNote(build);
  const [before, after] = built.split(build.commit);
  return (
    <p>
      {before}
      <a className="underline underline-offset-4" href={build.address}>
        {build.commit}
      </a>
      {after}
      {clock && <Fragment> {clock}</Fragment>}
    </p>
  );
}
