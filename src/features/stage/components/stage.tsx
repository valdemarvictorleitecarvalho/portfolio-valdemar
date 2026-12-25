import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { owner } from '@/config/site';
import type { BuildInfo } from '@/features/build-info';
import { useLocale } from '@/features/i18n';
import { type Project, ProjectList, ProjectText } from '@/features/projects';
import { useReducedMotion } from '@/shared/lib/motion';
import { useStage } from '../hooks/use-stage';
import { savedScroll } from '../model/saved-scroll';
import { stopOf, trackLength } from '../model/scene';
import { Lens } from './lens';
import { OrbitNote } from './orbit-note';
import { OrbitPath } from './orbit-path';
import { PauseButton } from './pause-button';
import { Sheet } from './sheet';
import './stage.css';
import './sheet.css';

/** Invisible marks along the scroll, one per project, so links and the address bar can point to a project. */
function Stops({ projects }: Readonly<{ projects: Project[] }>) {
  const at = (index: number) => ({ '--at': stopOf(index) }) as CSSProperties;
  return (
    <>
      <span id="work" className="stage-stop-work" style={at(0)} />
      {projects.map(({ slug }, i) => (
        <span key={slug} id={slug} className="stage-stop" style={at(i)} />
      ))}
    </>
  );
}

/**
 * First screen and selected work: the name as an outline, the portrait in front of it and the projects in orbit.
 * Scrolling takes each project out of the orbit and turns its drawings into the real screens.
 *
 * With reduced motion or without JavaScript, the first screen is still and the projects are a plain list below it.
 */
export function Stage({
  projects,
  build,
  children,
}: Readonly<{
  projects: Project[];
  build: BuildInfo;
  children: ReactNode;
}>) {
  const { stage: text, projects: projectText } = useLocale().messages;
  const [firstName] = owner.name.split(' ');
  const reducedMotion = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const { writing, retype } = useStage({ track, stage, reducedMotion });

  // The document arrives with the plain list, which has another height. Once the stage exists, the visitor goes back
  // to where the reload left them, or else to the project of the address. When the router draws this page by itself,
  // as on the way back from a project, the stage is there from the start and the router places the scroll.
  const arrivedAsList = useRef(reducedMotion);
  const { key } = useLocation();
  useEffect(() => {
    if (reducedMotion || !arrivedAsList.current) return;
    arrivedAsList.current = false;
    const top = savedScroll(key);
    if (top !== undefined) scrollTo({ top, behavior: 'instant' });
    else if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [reducedMotion, key]);

  return (
    <>
      <div
        ref={track}
        className="stage-track"
        data-scrolls={reducedMotion ? undefined : ''}
        style={{ '--length': trackLength(projects.length) } as CSSProperties}
      >
        {!reducedMotion && <Stops projects={projects} />}
        <section ref={stage} className="stage">
          <div className="stage-scene">
            <h1 className="sr-only">{owner.name}</h1>
            <div className="stage-name" aria-hidden="true">
              {firstName}
              <span className="stage-name-solid">{firstName}</span>
            </div>
            <canvas role="img" aria-label={text.portrait} className="stage-face" />
            {!reducedMotion && (
              <>
                <OrbitPath half="back" />
                <OrbitPath half="front" />
                <OrbitNote build={build} />
                <h2 className="sr-only">{projectText.heading}</h2>
                {projects.map(({ slug, title, screens }, i) =>
                  screens.map((screen, position) => (
                    <Sheet
                      key={screen.name + slug}
                      screen={screen}
                      slug={slug}
                      title={title}
                      project={i}
                      position={position}
                    />
                  )),
                )}
              </>
            )}
            <Lens />
            <div className="stage-foot">
              <div data-intro="" className="max-w-lede">
                {children}
              </div>
              {!reducedMotion && (
                <div data-intro="" className="stage-controls">
                  <button type="button" className="stage-retype link" onClick={() => retype()}>
                    {writing === 'characters' ? text.toCommits : text.toCharacters}
                  </button>
                  <PauseButton />
                </div>
              )}
            </div>
            {!reducedMotion &&
              projects.map((project, i) => (
                <article
                  key={project.slug}
                  data-project={i}
                  data-project-text=""
                  aria-labelledby={`${project.slug}-title`}
                  className="stage-corner stage-project max-w-project"
                >
                  <ProjectText project={project} />
                </article>
              ))}
          </div>
        </section>
      </div>
      {reducedMotion && (
        <section
          id="work"
          aria-labelledby="work-title"
          className="mx-auto max-w-page scroll-mt-24 px-4 py-32 tablet:px-8 desktop:px-12"
        >
          <h2 id="work-title" className="sr-only">
            {projectText.heading}
          </h2>
          <ProjectList projects={projects} />
        </section>
      )}
    </>
  );
}
