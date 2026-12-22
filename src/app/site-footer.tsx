import { type BuildInfo, BuildNote } from '@/features/build-info';

/** Footer of every page. */
export function SiteFooter({ build }: { build: BuildInfo }) {
  return (
    <footer className="border-line border-t px-4 py-8 text-muted text-small tablet:px-8 desktop:px-12">
      <BuildNote build={build} />
    </footer>
  );
}
