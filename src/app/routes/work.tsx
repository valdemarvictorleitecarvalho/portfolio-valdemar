import { data } from 'react-router';
import { owner } from '@/config/site';
import { Demo, SectionScene } from '@/features/demo';
import { demoFor } from '@/features/demo/index.server';
import { localeFromPath } from '@/features/i18n';
import { ProjectPageView } from '@/features/projects';
import { pageFor } from '@/features/projects/index.server';
import { PageMeta } from '../page-meta';
import type { Route } from './+types/work';

export function loader({ url, params }: Route.LoaderArgs) {
  const locale = localeFromPath(url.pathname);
  const page = pageFor(locale, params.slug);
  if (!page) throw data(null, { status: 404 });
  return { locale, page, demo: demoFor(locale, params.slug) };
}

/** Page of one project. */
export default function Work({
  loaderData: { locale, page, demo },
}: Pick<Route.ComponentProps, 'loaderData'>) {
  const { slug, title, summary, screens } = page.project;
  return (
    <main id="content" tabIndex={-1} className="outline-none">
      <PageMeta title={`${title}, ${owner.name}`} description={summary} />
      {/* A new key, so that another project or another language starts the page from the beginning. */}
      <ProjectPageView
        key={`${locale} ${slug}`}
        page={page}
        demo={demo && <Demo slug={slug} title={title} text={demo} screens={screens} />}
        scene={demo && ((part) => <SectionScene slug={slug} part={part} text={demo} />)}
      />
    </main>
  );
}
