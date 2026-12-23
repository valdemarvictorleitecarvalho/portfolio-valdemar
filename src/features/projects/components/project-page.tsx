import { type ReactNode, useMemo } from 'react';
import { Link } from 'react-router';
import { homeAddress } from '@/config/locales';
import { fill, useLocale } from '@/features/i18n';
import { Drafted } from '@/shared/ui/drafted';
import { Icon } from '@/shared/ui/icon';
import { SectionNav } from '@/shared/ui/section-nav';
import type { ProjectPage } from '../model/page';
import type { ProjectScreen } from '../model/project';
import { Flow } from './flow';
import './project-page.css';

/** A part of the page. */
function Part({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <h2 id={`${id}-title`} className="font-heading font-strong text-section">
        {heading}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A screen that is drawn as it comes into view, with what it shows written below. */
function Figure({ screen, sizes }: { screen: ProjectScreen; sizes: string }) {
  const { alt, src, srcSet, width, height, drawing } = screen;
  return (
    <figure>
      <Drafted className="screen-frame" drawing={drawing}>
        <img src={src} srcSet={srcSet} sizes={sizes} alt="" width={width} height={height} loading="lazy" />
      </Drafted>
      <figcaption className="mt-3 max-w-prose text-muted text-small">{alt}</figcaption>
    </figure>
  );
}

type ProjectPageViewProps = {
  page: ProjectPage;
  /** Goes over the cover, inside a box with the same width, and brings its own note about the data. */
  demo?: ReactNode;
  /** A small drawing for a section, or for a decision by its position. */
  scene?: (part: 'problem' | 'result' | number) => ReactNode;
};

/** The story of a project: why it exists, how it works, what we decided and what came out of it. */
export function ProjectPageView({ page, demo, scene }: ProjectPageViewProps) {
  const { locale, messages } = useLocale();
  const { work: text, projects } = messages;
  const { project, gallery, next } = page;
  const [cover, ...others] = project.screens;
  const upright = Boolean(cover && cover.height > cover.width);
  const home = homeAddress(locale);
  const sections = useMemo(
    () => [
      { id: 'problem', name: text.problem },
      { id: 'how', name: text.how },
      { id: 'decisions', name: text.decisions },
      { id: 'result', name: text.result },
      { id: 'screens', name: text.screens },
    ],
    [text],
  );

  return (
    <article className="mx-auto max-w-page px-4 pt-24 pb-32 tablet:px-8 desktop:px-12 desktop:pt-32">
      <header>
        <Link className="link" to={`${home}#${project.slug}`} viewTransition>
          <Icon name="arrowLeft" /> {text.back}
        </Link>
        <h1 className="work-title" data-text={project.title}>
          {project.title}
        </h1>
        <div className="work-intro">
          <p className="text-lead">{project.summary}</p>
          <dl>
            <dt>{text.role}</dt>
            <dd>{page.role}</dd>
            <dt>{text.period}</dt>
            <dd>{page.period}</dd>
            <dt>{text.stack}</dt>
            <dd>{page.stack.join(', ')}</dd>
          </dl>
        </div>
        {project.code && (
          <a
            className="link mt-4"
            href={project.code}
            aria-label={fill(projects.codeOf, { title: project.title })}
          >
            {projects.code} <Icon name="arrowUpRight" />
          </a>
        )}
      </header>

      {cover && (
        <div className="work-frame">
          <div className="work-cover" data-upright={upright || undefined}>
            {(upright ? [cover, ...others] : [cover]).map(({ name, src, srcSet, alt, width, height }, i) => (
              <img
                key={name}
                className={i === 0 ? 'work-cover-main' : undefined}
                src={src}
                srcSet={srcSet}
                sizes={upright ? '(width >= 1200px) 260px, 45vw' : '(width >= 1200px) 1104px, 100vw'}
                alt={alt}
                width={width}
                height={height}
                // On a phone two upright screens share the first row, and either can be the largest thing on it.
                fetchPriority={i < (upright ? 2 : 1) ? 'high' : undefined}
              />
            ))}
          </div>
          {demo ??
            (project.sampleData && <p className="mt-3 text-muted text-small">{projects.sampleData}</p>)}
        </div>
      )}

      <div className="work-body">
        <SectionNav label={text.contents} sections={sections} />
        <div className="grid min-w-0 gap-24">
          <Part id="problem" heading={text.problem}>
            <p className="max-w-prose text-lead">{page.problem}</p>
            {scene && <div className="mt-12">{scene('problem')}</div>}
          </Part>
          <Part id="how" heading={text.how}>
            <p className="mb-8 max-w-prose">{page.how}</p>
            <Flow flow={page.flow} />
            {page.credit && (
              <p className="mt-8 max-w-prose text-muted">
                {page.credit.text}{' '}
                <a className="underline underline-offset-4" href={page.credit.address}>
                  GitHub
                </a>
              </p>
            )}
          </Part>
          <Part id="decisions" heading={text.decisions}>
            <ul className="grid gap-12">
              {page.decisions.map(({ title, text: why, cost }, i) => (
                <li key={title} className="decision">
                  <h3 className="font-heading font-strong text-heading">{title}</h3>
                  {scene && <div className="decision-scene">{scene(i)}</div>}
                  <div className="decision-text max-w-prose">
                    <p>{why}</p>
                    <p className="mt-3 text-muted">
                      <strong className="font-strong text-ink">{text.cost}</strong> {cost}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Part>
          <Part id="result" heading={text.result}>
            <p className="max-w-prose text-lead">{page.result}</p>
            {scene && <div className="mt-12">{scene('result')}</div>}
          </Part>
          <Part id="screens" heading={text.screens}>
            <div className="work-screens" data-upright={upright || undefined}>
              {[...(upright ? [] : others), ...gallery].map((screen) => (
                <Figure
                  key={screen.name}
                  screen={screen}
                  sizes={upright ? '(width >= 1024px) 260px, 80vw' : '(width >= 1024px) 820px, 100vw'}
                />
              ))}
            </div>
          </Part>
        </div>
      </div>

      {next && (
        <Link className="work-next" to={`${home}work/${next.slug}/`} viewTransition>
          <span className="text-muted">{text.next}</span>
          <span className="work-title" data-text={next.title}>
            {next.title}
          </span>
        </Link>
      )}
    </article>
  );
}
