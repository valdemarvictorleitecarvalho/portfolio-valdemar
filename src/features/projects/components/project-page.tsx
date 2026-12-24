import { type ReactNode, useMemo } from 'react';
import { Link } from 'react-router';
import { homeAddress } from '@/config/locales';
import { fill, useLocale } from '@/features/i18n';
import { Drafted } from '@/shared/ui/drafted';
import { Icon } from '@/shared/ui/icon';
import { OutlineName } from '@/shared/ui/outline-name';
import { SectionNav } from '@/shared/ui/section-nav';
import type { Cut, ProjectPage } from '../model/page';
import type { ProjectScreen } from '../model/project';
import { rules } from '../model/rules';
import { AccessVault } from './access-vault';
import { Bench } from './bench';
import { BladeTitle } from './blade-title';
import { CoveredName } from './covered-name';
import { Crowd } from './crowd';
import { CurveToy } from './curve-toys';
import { CutName } from './cut-name';
import { DayLine } from './day-line';
import { DecisionToy } from './decision-toys';
import { GlucoseMeter } from './glucose-meter';
import { LetteredFigure } from './lettered-figure';
import { Razor } from './razor';
import { ReviewStage } from './review-stage';
import { Ruler } from './ruler';
import { SensorTrace } from './sensor-trace';
import { SplitScreens } from './split-screens';
import { TableSearch } from './table-search';
import { WaveName } from './wave-name';
import './project-page.css';

type PartProps = {
  id: keyof Cut['words']['excess'];
  heading: string;
  outlined?: boolean;
  covered?: boolean;
  waved?: boolean;
  /** The address that the blade cuts away before the name. */
  excess?: string;
  children: ReactNode;
};

/** A part of the page. Its name can be large: filled by the pen, left by the blade, uncovered or settled. */
function Part({ id, heading, outlined, covered, waved, excess, children }: PartProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      {excess ? (
        <CutName id={`${id}-title`} excess={excess}>
          {heading}
        </CutName>
      ) : covered ? (
        <CoveredName id={`${id}-title`}>{heading}</CoveredName>
      ) : waved ? (
        <WaveName id={`${id}-title`}>{heading}</WaveName>
      ) : outlined ? (
        <OutlineName id={`${id}-title`} className="part-name">
          {heading}
        </OutlineName>
      ) : (
        <h2 id={`${id}-title`} className="font-heading font-strong text-section">
          {heading}
        </h2>
      )}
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
};

/** The story of a project: why it exists, how it works, what we decided and what came out of it. */
export function ProjectPageView({ page, demo }: ProjectPageViewProps) {
  const { locale, messages } = useLocale();
  const { work: text, projects } = messages;
  const { project, gallery, next, review, cut, vault, curve, flow } = page;
  const outlined = review !== undefined;
  const covered = vault !== undefined;
  const waved = curve !== undefined;
  const excess = cut?.words.excess;
  // The link that the reader cuts is the last one of the shortener, so both show the same code.
  const code = cut && rules.start(cut.counter, cut.saved).links[0]?.[0];
  const [cover, ...others] = project.screens;
  const upright = Boolean(cover && cover.height > cover.width);
  const home = homeAddress(locale);
  const screens = [...(upright ? [] : others), ...gallery];
  const [right, left] = screens;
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
      className={`mx-auto max-w-page px-4 pt-24 pb-32 tablet:px-8 desktop:px-12 desktop:pt-32 ${outlined ? 'work-review' : ''} ${cut ? 'work-cut' : ''} ${vault ? 'work-vault' : ''} ${curve ? 'work-curve' : ''}`}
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
        <div className="grid min-w-0 gap-(--between)">
          <Part
            id="problem"
            heading={text.problem}
            outlined={outlined}
            covered={covered}
            waved={waved}
            excess={excess?.problem}
          >
            <p className="max-w-prose text-lead">{page.problem}</p>
            {vault ? (
              <TableSearch vault={vault} />
            ) : cut && code ? (
              <Razor cut={cut} code={code} />
            ) : review ? (
              <ul className="work-rivals" aria-label={review.words.rivals}>
                {review.rivals.map((name) => (
                  <OutlineName key={name} as="li">
                    {name}
                  </OutlineName>
                ))}
              </ul>
            ) : (
              curve && <DayLine curve={curve} />
            )}
          </Part>
          <Part
            id="how"
            heading={text.how}
            outlined={outlined}
            covered={covered}
            waved={waved}
            excess={excess?.how}
          >
            <p className="mb-8 max-w-prose">{page.how}</p>
            {vault ? (
              <AccessVault vault={vault} />
            ) : cut ? (
              <Bench cut={cut} />
            ) : review ? (
              <ReviewStage review={review} />
            ) : (
              flow && <SensorTrace flow={flow} />
            )}
            {curve && <GlucoseMeter curve={curve} />}
            {page.credit && (
              <p className="mt-8 max-w-prose text-muted">
                {page.credit.text}{' '}
                <a className="underline underline-offset-4" href={page.credit.address}>
                  GitHub
                </a>
              </p>
            )}
          </Part>
          <Part
            id="decisions"
            heading={text.decisions}
            outlined={outlined}
            covered={covered}
            waved={waved}
            excess={excess?.decisions}
          >
            <ul className={covered || waved ? 'grid gap-16 desktop:gap-24' : 'grid gap-12'}>
              {page.decisions.map(({ title, text: why, cost }, i) => (
                <li key={title} className="decision">
                  {cut ? (
                    <BladeTitle>{title}</BladeTitle>
                  ) : (
                    <h3 className="font-heading font-strong text-heading">{title}</h3>
                  )}
                  <div className="decision-text max-w-prose">
                    <p>{why}</p>
                    <p className="mt-3 text-muted">
                      <strong className="font-strong text-ink">{text.cost}</strong> {cost}
                    </p>
                  </div>
                  {vault && <DecisionToy vault={vault} at={i} />}
                  {curve && <CurveToy curve={curve} at={i} />}
                </li>
              ))}
            </ul>
            {cut && (
              <div className="clouds">
                {cut.clouds.map((name, i) => (
                  <div key={name} className="cloud">
                    <strong>{name}</strong>
                    <p>{cut.words.clouds[i]}</p>
                  </div>
                ))}
              </div>
            )}
          </Part>
          <Part
            id="result"
            heading={text.result}
            outlined={outlined}
            covered={covered}
            waved={waved}
            excess={excess?.result}
          >
            {review && <LetteredFigure figure={review.figure} word={review.words.test} />}
            <p className="max-w-prose text-lead">{page.result}</p>
            {vault && <Crowd vault={vault} />}
            {curve && <Ruler curve={curve} />}
          </Part>
          <Part
            id="screens"
            heading={text.screens}
            outlined={outlined}
            covered={covered}
            waved={waved}
            excess={excess?.screens}
          >
            {cut && left && right ? (
              <SplitScreens left={left} right={right} words={cut.words} />
            ) : (
              <div className={curve ? 'thread' : undefined}>
                {curve && (
                  <svg
                    className="thread-line"
                    viewBox="0 0 1000 400"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M0 96H167C333 96 333 224 500 224C667 224 667 144 833 144H1000" />
                  </svg>
                )}
                <div className="work-screens" data-upright={upright || undefined}>
                  {screens.map((screen) => (
                    <Figure
                      key={screen.name}
                      screen={screen}
                      sizes={upright ? '(width >= 1024px) 260px, 80vw' : '(width >= 1024px) 820px, 100vw'}
                    />
                  ))}
                </div>
              </div>
            )}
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
