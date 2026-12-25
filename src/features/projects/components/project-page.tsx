import { type ReactNode, useMemo } from 'react';
import { Link } from 'react-router';
import { homeAddress } from '@/config/locales';
import { workPage } from '@/config/paths';
import { fill, useLocale } from '@/features/i18n';
import { Drafted } from '@/shared/ui/drafted';
import { Icon } from '@/shared/ui/icon';
import { SectionNav } from '@/shared/ui/section-nav';
import type { ProjectPage } from '../model/page';
import type { ProjectScreen } from '../model/project';
import type { PartId, Story } from './stories/story';
import { storyOf } from './stories/story-of';
import './project-page.css';

type PartProps = { id: PartId; heading: string; name: Story['name']; children: ReactNode };

/** A part of the page. */
function Part({ id, heading, name, children }: Readonly<PartProps>) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      {name?.(id, heading) ?? (
        <h2 id={`${id}-title`} className="font-heading font-strong text-section">
          {heading}
        </h2>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A screen that is drawn as it comes into view, with what it shows written below. */
function Figure({ screen, sizes }: Readonly<{ screen: ProjectScreen; sizes: string }>) {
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
};

/** The story of a project: why it exists, how it works, what we decided and what came out of it. */
export function ProjectPageView({ page, demo }: Readonly<ProjectPageViewProps>) {
  const { locale, messages } = useLocale();
  const { work: text, projects } = messages;
  const { project, gallery, next } = page;
  const story = storyOf(page);
  const [cover, ...others] = project.screens;
  const upright = Boolean(cover && cover.height > cover.width);
  const home = homeAddress(locale);
  // How many images of the cover are on the first screen of a phone.
  const first = upright ? 2 : 1;
  const told = story.className ? `work-told ${story.className}` : '';
  const screens = [...(upright ? [] : others), ...gallery];
  const list = (
    <div className="work-screens" data-upright={upright || undefined}>
      {screens.map((screen) => (
        <Figure
          key={screen.name}
          screen={screen}
          sizes={upright ? '(width >= 1024px) 260px, 80vw' : '(width >= 1024px) 820px, 100vw'}
        />
      ))}
    </div>
  );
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
    <article
      className={`mx-auto max-w-page px-4 pt-24 pb-32 tablet:px-8 desktop:px-12 desktop:pt-32 ${told}`}
    >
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
            {projects.code}
          </a>
        )}
      </header>

      {cover && (
        <div className="work-frame">
          <div className="work-cover" data-upright={upright || undefined}>
            {(upright ? [cover, ...others] : [cover]).map(
              ({ name, src, coverSrcSet, alt, width, height }, i) => (
                <img
                  key={name}
                  className={i === 0 ? 'work-cover-main' : undefined}
                  src={src}
                  srcSet={coverSrcSet}
                  sizes={upright ? '(width >= 1200px) 264px, 45vw' : '(width >= 1200px) 1104px, 100vw'}
                  alt={alt}
                  width={width}
                  height={height}
                  // On a phone two upright screens share the first row, and either can be the largest thing on it.
                  fetchPriority={i < first ? 'high' : undefined}
                />
              ),
            )}
          </div>
          {demo ??
            (project.sampleData && <p className="mt-3 text-muted text-small">{projects.sampleData}</p>)}
        </div>
      )}

      <div className="work-body">
        <SectionNav label={text.contents} sections={sections} />
        <div className="grid min-w-0 gap-(--between)">
          <Part id="problem" heading={text.problem} name={story.name}>
            <p className="max-w-prose text-lead">{page.problem}</p>
            {story.problem}
          </Part>
          <Part id="how" heading={text.how} name={story.name}>
            <p className="mb-8 max-w-prose">{page.how}</p>
            {story.how}
            {page.credit && (
              <p className="mt-8 max-w-prose text-muted">
                {page.credit.text}{' '}
                <a className="underline underline-offset-4" href={page.credit.address}>
                  GitHub
                </a>
              </p>
            )}
          </Part>
          <Part id="decisions" heading={text.decisions} name={story.name}>
            <ul className={story.toy ? 'grid gap-16 desktop:gap-24' : 'grid gap-12'}>
              {page.decisions.map(({ title, text: why, cost }, i) => (
                <li key={title} className="decision">
                  {story.decisionTitle?.(title) ?? (
                    <h3 className="font-heading font-strong text-heading">{title}</h3>
                  )}
                  <div className="decision-text max-w-prose">
                    <p>{why}</p>
                    <p className="mt-3 text-muted">
                      <strong className="font-strong text-ink">{text.cost}</strong> {cost}
                    </p>
                  </div>
                  {story.toy?.(i)}
                </li>
              ))}
            </ul>
            {story.afterDecisions}
          </Part>
          <Part id="result" heading={text.result} name={story.name}>
            {story.beforeResult}
            <p className="max-w-prose text-lead">{page.result}</p>
            {story.afterResult}
          </Part>
          <Part id="screens" heading={text.screens} name={story.name}>
            {story.frameScreens?.(list, screens) ?? <div>{list}</div>}
          </Part>
        </div>
      </div>

      {next && (
        <Link className="work-next" to={`${home}${workPage(next.slug)}`} viewTransition>
          <span className="text-muted">{text.next}</span>
          <span className="work-title" data-text={next.title}>
            {next.title}
          </span>
        </Link>
      )}
    </article>
  );
}
