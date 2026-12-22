import type { Project } from '../model/project';
import { ProjectText } from './project-text';

/** Plain list of projects. It is the whole experience without JavaScript or with reduced motion. */
export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <div className="grid gap-24">
      {projects.map((project) => (
        <article
          key={project.slug}
          id={project.slug}
          aria-labelledby={`${project.slug}-title`}
          className="grid scroll-mt-24 gap-6"
        >
          <img
            src={project.screen.src}
            alt={project.screen.alt}
            width={project.screen.width}
            height={project.screen.height}
            loading="lazy"
            className="h-auto max-h-screen-image w-auto max-w-full border border-line"
          />
          <div>
            <ProjectText project={project} />
          </div>
        </article>
      ))}
    </div>
  );
}
