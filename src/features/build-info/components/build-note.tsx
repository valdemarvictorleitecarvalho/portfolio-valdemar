import { Fragment } from 'react';
import { useBuildNote } from '../hooks/use-build-note';
import type { BuildInfo } from '../model/build-info';

/** The build note as text, with a link to the commit. */
export function BuildNote({ build }: Readonly<{ build: BuildInfo }>) {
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
