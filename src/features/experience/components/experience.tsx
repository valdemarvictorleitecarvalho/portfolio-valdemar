import { useState } from 'react';
import { Drafted } from '@/shared/ui/drafted';
import { Section } from '@/shared/ui/section';
import { tracks } from '../data/tracks';
import type { ExperienceContent } from '../index.server';
import { activeIn, monthNumber } from '../model/timeline';
import { Timeline } from './timeline';
import './experience.css';

/** Where I worked and studied: a timeline to scale, and what I did in each place. */
export function Experience({ content: { text, today } }: { content: ExperienceContent }) {
  const [month, setMonth] = useState(monthNumber(today));
  const active = activeIn(tracks, month, today);

  return (
    <Section id="experience" heading={text.heading} lead={text.lead}>
      <Drafted>
        <Timeline text={text} today={today} month={month} active={active} onMonth={setMonth} />
      </Drafted>
      <ol className="mt-16 grid gap-16">
        {text.roles.map(({ track, place, title, period, points }) => (
          <li key={track} className="role" data-active={active.includes(track) || undefined}>
            <div>
              <h3 className="font-heading font-strong text-heading">{place}</h3>
              <p className="mt-2 text-muted">{period}</p>
            </div>
            <div className="max-w-prose">
              <p className="font-strong">{title}</p>
              {points.length > 0 && (
                <ul className="mt-4 grid gap-3">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
