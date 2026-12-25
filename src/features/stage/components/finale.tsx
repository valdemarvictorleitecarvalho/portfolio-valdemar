import { type ReactNode, useRef } from 'react';
import { owner } from '@/config/site';
import type { Project } from '@/features/projects';
import { useReducedMotion } from '@/shared/lib/motion';
import { useFinale } from '../hooks/use-finale';
import { Lens } from './lens';
import { OrbitPath } from './orbit-path';
import { PauseButton } from './pause-button';
import { Sheet } from './sheet';
import './stage.css';
import './sheet.css';

type FinaleProps = {
  /** Address of the scene, for links such as `#contact`. */
  id: string;
  projects: Project[];
  children: ReactNode;
};

/**
 * The first scene again, now finished: the name is solid and the projects in orbit are the real screens.
 * It repeats what the page has already said, so for screen readers it is only its text.
 */
export function Finale({ id, projects, children }: Readonly<FinaleProps>) {
  const [firstName] = owner.name.split(' ');
  const stage = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  useFinale(stage, reducedMotion);

  return (
    <section id={id} className="finale">
      <div ref={stage} className="stage">
        <div className="stage-scene">
          <div className="stage-name" aria-hidden="true">
            {firstName}
          </div>
          {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas takes no focus, and the first one was described */}
          <canvas aria-hidden="true" className="stage-face" />
          {!reducedMotion && (
            <>
              <OrbitPath half="back" />
              <OrbitPath half="front" />
              {projects.map(({ slug, title, screens }, i) =>
                screens.map((screen, position) => (
                  <Sheet
                    key={screen.name + slug}
                    screen={screen}
                    slug={slug}
                    title={title}
                    project={i}
                    position={position}
                    decorative
                  />
                )),
              )}
            </>
          )}
          <Lens />
          {!reducedMotion && (
            <div className="stage-controls">
              <PauseButton />
            </div>
          )}
        </div>
      </div>
      <div className="finale-text">{children}</div>
    </section>
  );
}
