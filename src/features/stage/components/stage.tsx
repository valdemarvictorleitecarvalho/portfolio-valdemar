import { Fragment, type ReactNode, useRef } from 'react';
import { owner } from '@/config/site';
import { useLocale } from '@/features/i18n';
import type { Project } from '@/features/projects';
import { useReducedMotion } from '@/shared/lib/motion';
import { useStage } from '../hooks/use-stage';
import { Lens } from './lens';
import { OrbitPath } from './orbit-path';
import { DetailSheet, ProjectSheet } from './sheet';
import './stage.css';
import './sheet.css';

/**
 * First screen: the name as an outline, the portrait in front of it with the projects in orbit, and the
 * introduction in the corner. With reduced motion there is no orbit, since the project list tells the same.
 */
export function Stage({ projects, children }: { projects: Project[]; children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const { stage: text } = useLocale().messages;
  const [firstName] = owner.name.split(' ');
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lens = useRef<SVGSVGElement>(null);
  const solidName = useRef<HTMLSpanElement>(null);
  const { writing, retype } = useStage({ stage, canvas, lens, solidName });

  return (
    <section ref={stage} className="stage">
      <div className="stage-scene">
        <h1 className="sr-only">{owner.name}</h1>
        <div className="stage-name" aria-hidden="true">
          {firstName}
          <span ref={solidName} className="stage-name-solid">
            {firstName}
          </span>
        </div>
        <canvas ref={canvas} role="img" aria-label={text.portrait} className="stage-face" />
        {!reducedMotion && (
          <>
            <OrbitPath half="back" />
            <OrbitPath half="front" />
            {projects.map((project) => (
              <Fragment key={project.slug}>
                <ProjectSheet project={project} />
                <DetailSheet project={project} />
              </Fragment>
            ))}
          </>
        )}
        <Lens ref={lens} />
        <div className="stage-lede max-w-lede">{children}</div>
        <button type="button" className="stage-retype link" onClick={() => retype()}>
          {writing === 'characters' ? text.toCommits : text.toCharacters}
        </button>
      </div>
    </section>
  );
}
