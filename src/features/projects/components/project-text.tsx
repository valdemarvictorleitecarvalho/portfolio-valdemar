import { Link } from 'react-router';
import { homeAddress } from '@/config/locales';
import { fill, useLocale } from '@/features/i18n';
import { Icon } from '@/shared/ui/icon';
import type { Project } from '../model/project';

/** Name, summary and code link of a project. The article around it is labelled by the title. */
export function ProjectText({
  project: { slug, title, summary, code, sampleData, hasPage },
}: {
  project: Project;
}) {
  const { locale, messages } = useLocale();
  const { projects: text } = messages;
  return (
    <>
      <h3 id={`${slug}-title`} className="font-heading font-strong text-title">
        {title}
      </h3>
      <p className="mt-3 max-w-prose text-lead">{summary}</p>
      {(code || sampleData || hasPage) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          {hasPage && (
            <Link
              className="link"
              to={`${homeAddress(locale)}work/${slug}/`}
              data-story=""
              aria-label={fill(text.storyOf, { title })}
              viewTransition
            >
              {text.story}
            </Link>
          )}
          {code && (
            <a className="link" href={code} aria-label={fill(text.codeOf, { title })}>
              {text.code}
              <Icon name="arrowUpRight" />
            </a>
          )}
          {sampleData && <p className="text-muted text-small">{text.sampleData}</p>}
        </div>
      )}
    </>
  );
}
