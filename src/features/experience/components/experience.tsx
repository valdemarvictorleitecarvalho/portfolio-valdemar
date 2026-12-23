import { type CSSProperties, useRef, useState } from 'react';
import { locales } from '@/config/locales';
import { useLocale } from '@/features/i18n';
import { drawnAcross, usePen } from '@/shared/lib/pen';
import { tracks } from '../data/tracks';
import type { ExperienceContent } from '../index.server';
import { activeIn, monthNumber, nameOf, piecesOf, scaleOf } from '../model/timeline';
import { Timeline } from './timeline';

/**
 * Where I worked and studied. The years are written with the names of what filled them, and what I did in each place
 * starts below the month in which it began.
 */
export function Experience({ content: { text, today } }: { content: ExperienceContent }) {
  const { lang } = locales[useLocale().locale];
  const root = useRef<HTMLDivElement>(null);
  /** The scroll brings the line to today, until the visitor takes it. */
  const taken = useRef(false);
  const now = monthNumber(today);
  const [month, setMonth] = useState(now);
  const active = activeIn(tracks, month, today);
  const scale = scaleOf(tracks, today);
  const startOf = (id: string) => {
    const span = tracks.find((track) => track.id === id)?.spans[0];
    return span ? (piecesOf(span, today, scale)[0]?.start ?? 0) : 0;
  };

  usePen(root, drawnAcross, () => ({
    paint(amount) {
      if (!taken.current) setMonth(Math.round(scale.from + (now - scale.from) * amount));
    },
    finish() {
      if (!taken.current) setMonth(now);
    },
  }));

  return (
    <section id="experience" aria-labelledby="experience-title" className="experience">
      <div className="experience-scene">
        <Timeline
          root={root}
          text={text}
          today={today}
          month={month}
          active={active}
          onMonth={(chosen) => {
            taken.current = true;
            setMonth(chosen);
          }}
          onReach={() => {
            if (!taken.current) setMonth(now);
            taken.current = true;
          }}
        />
        <div className="experience-month">
          <div aria-hidden="true">
            <p className="experience-now">{nameOf(month, lang)}</p>
            <ul>
              {active.length ? (
                active.map((id) => <li key={id}>{text.names[id as keyof typeof text.names]}</li>)
              ) : (
                <li>{text.nothing}</li>
              )}
            </ul>
          </div>
          <p>{text.lead}</p>
        </div>
      </div>
      <ol className="experience-roles">
        {text.roles.map(({ track, place, title, period, points }) => (
          <li
            key={track}
            data-active={active.includes(track) || undefined}
            style={{ '--start': startOf(track) } as CSSProperties}
          >
            <h3>{place}</h3>
            <p className="text-muted">{period}</p>
            <p className="mt-4 font-strong">{title}</p>
            {points.length > 0 && (
              <ul className="mt-4 grid gap-3">
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
