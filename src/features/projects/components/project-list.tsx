import { fill, useLocale } from '@/features/i18n';
import { Icon } from '@/shared/ui/icon';
import type { Project } from '../model/project';

/** Plain list of projects. It is the whole experience without JavaScript or with reduced motion. */
export function ProjectList({ projects }: { projects: Project[] }) {
  const { projects: text } = useLocale().messages;
  return (
    <div className="grid gap-24">
      {projects.map(({ slug, title, summary, code, sampleData, screen }) => (
        <article key={slug} id={slug} aria-labelledby={`${slug}-title`} className="scroll-mt-24">
          <figure>
            <img
              src={screen.src}
              alt={screen.alt}
              width={screen.width}
              height={screen.height}
              loading="lazy"
              className="max-h-screen-image w-auto max-w-full border border-line"
            />
            {sampleData && <figcaption className="mt-2 text-muted text-small">{text.sampleData}</figcaption>}
          </figure>
          <h3 id={`${slug}-title`} className="mt-6 font-heading font-strong text-title">
            {title}
          </h3>
          <p className="mt-3 max-w-prose text-lead">{summary}</p>
          {code && (
            <a className="link mt-4" href={code} aria-label={fill(text.codeOf, { title })}>
              {text.code}
              <Icon name="arrowUpRight" />
            </a>
          )}
        </article>
      ))}
    </div>
  );
}
