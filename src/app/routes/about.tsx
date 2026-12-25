import { type Measured, owner } from '@/config/site';
import { About } from '@/features/about';
import { aboutFor } from '@/features/about/index.server';
import { localeFromPath } from '@/features/i18n';
import saved from '../../config/measured.json';
import { PageMeta } from '../page-meta';
import type { Route } from './+types/about';

/** Reads the text and the last measurement during the build. */
export function loader({ url }: Route.LoaderArgs) {
  // The file is empty until the first measurement.
  const measured = 'date' in saved ? (saved as Measured) : undefined;
  return { content: aboutFor(localeFromPath(url.pathname)), measured };
}

/** How this site was made. */
export default function AboutPage({
  loaderData: { content, measured },
}: Readonly<Pick<Route.ComponentProps, 'loaderData'>>) {
  return (
    <main id="content" tabIndex={-1} className="outline-none">
      <PageMeta title={`${content.text.title}, ${owner.name}`} description={content.text.lead} />
      <About content={content} measured={measured} />
    </main>
  );
}
