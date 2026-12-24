import type { ReactNode } from 'react';

type SectionProps = {
  /** Address of the section, for links such as `#experience`. */
  id: string;
  heading: string;
  lead?: string;
  children: ReactNode;
};

/** A part of the page after the stage. The heading and the margins are the same in all of them. */
export function Section({ id, heading, lead, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto max-w-page scroll-mt-12 px-4 pt-(--between) pb-(--between) tablet:px-8 desktop:px-12"
    >
      <h2 id={`${id}-title`} className="font-heading font-strong text-section">
        {heading}
      </h2>
      {lead && <p className="mt-4 max-w-prose text-lead">{lead}</p>}
      <div className="mt-12 desktop:mt-16">{children}</div>
    </section>
  );
}
