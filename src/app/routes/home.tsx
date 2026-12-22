import { owner } from '@/config/site';
import { localeFromPath, useLocale } from '@/features/i18n';
import { ProjectList } from '@/features/projects';
import { projectsFor } from '@/features/projects/index.server';
import type { Route } from './+types/home';

const profiles = [
  { label: 'GitHub', href: owner.github },
  { label: 'LinkedIn', href: owner.linkedin },
];

export function loader({ url }: Route.LoaderArgs) {
  return { projects: projectsFor(localeFromPath(url.pathname)) };
}

/** Plain first version of the home. The stage grows around this content in later slices. */
export default function Home({ loaderData }: Pick<Route.ComponentProps, 'loaderData'>) {
  const { home, projects } = useLocale().messages;

  return (
    <main className="mx-auto max-w-page px-4 tablet:px-8 desktop:px-12">
      <title>{home.title}</title>
      <meta name="description" content={home.description} />
      <section className="flex min-h-svh flex-col justify-between gap-12 pt-24 pb-12">
        <h1 className="font-name font-name text-name">{owner.name}</h1>
        <div className="max-w-lede">
          <p className="text-lead">
            <strong className="font-strong">{home.role}</strong> {home.lede}
          </p>
          <ul className="mt-6 flex gap-6 font-medium">
            {profiles.map(({ label, href }) => (
              <li key={label}>
                <a className="link" href={href}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="work" aria-labelledby="work-title" className="scroll-mt-24 pb-32">
        <h2 id="work-title" className="sr-only">
          {projects.heading}
        </h2>
        <ProjectList projects={loaderData.projects} />
      </section>
    </main>
  );
}
