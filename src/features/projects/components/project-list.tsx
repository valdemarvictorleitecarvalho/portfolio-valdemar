import type { Project } from '../model/project';
import { ProjectText } from './project-text';

/** Plain list of projects. It is the whole experience without JavaScript or with reduced motion. */
export function ProjectList({ projects }: Readonly<{ projects: Project[] }>) {
  return (
    <div className="grid gap-24">
      {projects.map((project) => (
        <article
          key={project.slug}
          id={project.slug}
          aria-labelledby={`${project.slug}-title`}
          className="grid scroll-mt-24 gap-6"
        >
          <ul className="flex flex-wrap items-start gap-4">
            {project.screens.map(({ name, alt, src, srcSet, width, height }, i) => (
              <li key={name} className={i === 0 && width > height ? 'w-full' : 'flex-1 basis-screen'}>
                <img
                  src={src}
                  srcSet={srcSet}
                  sizes={
                    i === 0 && width > height
                      ? '(width >= 1200px) 1200px, 100vw'
                      : '(width >= 1200px) 580px, 50vw'
                  }
                  alt={alt}
                  width={width}
                  height={height}
                  loading="lazy"
                  className="h-auto w-full border border-line"
                />
              </li>
            ))}
          </ul>
          <div>
            <ProjectText project={project} />
          </div>
        </article>
      ))}
    </div>
  );
}
