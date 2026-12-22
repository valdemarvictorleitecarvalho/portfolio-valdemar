import { owner } from '@/config/site';
import { localeFromPath, useLocale } from '@/features/i18n';
import { ProjectList } from '@/features/projects';
import { projectsFor } from '@/features/projects/index.server';
import { Stage } from '@/features/stage';
import type { Route } from './+types/home';

const profiles = [
  { label: 'GitHub', href: owner.github },
  { label: 'LinkedIn', href: owner.linkedin },
];

export function loader({ url }: Route.LoaderArgs) {
  return { projects: projectsFor(localeFromPath(url.pathname)) };
}

/** Home page. */
export default function Home({ loaderData }: Pick<Route.ComponentProps, 'loaderData'>) {
  const { home, projects } = useLocale().messages;

  return (
    <main>
      <title>{home.title}</title>
      <meta name="description" content={home.description} />
      <Stage projects={loaderData.projects}>
        <p className="text-lead">
          <strong className="font-strong">{home.role}</strong> {home.lede}
        </p>
        <ul className="mt-4 flex gap-6">
          {profiles.map(({ label, href }) => (
            <li key={label}>
              <a className="link" href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Stage>
      <section
        id="work"
        aria-labelledby="work-title"
        className="mx-auto max-w-page scroll-mt-24 px-4 py-32 tablet:px-8 desktop:px-12"
      >
        <h2 id="work-title" className="sr-only">
          {projects.heading}
        </h2>
        <ProjectList projects={loaderData.projects} />
      </section>
    </main>
  );
}
