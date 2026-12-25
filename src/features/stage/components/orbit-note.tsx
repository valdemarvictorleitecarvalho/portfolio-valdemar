import { type BuildInfo, useBuildNote } from '@/features/build-info';

/**
 * The build note lettered along the orbit, like a note on a drawing. It is a decoration: the footer says the
 * same as text.
 */
export function OrbitNote({ build }: Readonly<{ build: BuildInfo }>) {
  const { built, clock } = useBuildNote(build);
  const line = (
    <textPath href="#orbit-note-path">
      {/* A narrow screen only has room for the time. */}
      <tspan className="stage-note-built">{built} </tspan>
      {clock}
    </textPath>
  );
  return (
    <svg className="stage-orbit stage-note" data-orbit="note" aria-hidden="true">
      <path id="orbit-note-path" />
      {/* The outline goes in a separate text. Together, the outline of a letter would cover the one before it. */}
      <text className="stage-note-halo">{line}</text>
      <text>{line}</text>
    </svg>
  );
}
