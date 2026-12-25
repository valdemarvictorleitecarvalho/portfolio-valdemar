import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react';
import { locales } from '@/config/locales';
import { useLocale } from '@/features/i18n';
import { drawnAcross, usePen } from '@/shared/lib/pen';
import { tracks } from '../data/tracks';
import { useToday } from '../hooks/use-today';
import type { ExperienceContent } from '../index.server';
import { activeIn, monthNumber, nameOf, piecesOf, scaleOf } from '../model/timeline';
import { Timeline } from './timeline';

/**
 * Where I worked and studied. The years are written with the names of what filled them, and what I did in each place
 * starts below the month in which it began.
 */
export function Experience({ content }: Readonly<{ content: ExperienceContent }>) {
  const { text } = content;
  const today = useToday(content.today);
  const { lang } = locales[useLocale().locale];
  const root = useRef<HTMLDivElement>(null);
  /** The scroll brings the line to today, until the visitor takes it. */
  const taken = useRef(false);
  const now = monthNumber(today);
  /** Without a chosen month, the line is at today, whenever that is. */
  const [chosen, setMonth] = useState<number | null>(null);
  const month = chosen ?? now;
  const active = activeIn(tracks, month, today);
  const scale = scaleOf(tracks, today);
  const startOf = (id: string) => {
    const span = tracks.find((track) => track.id === id)?.spans[0];
    return span ? (piecesOf(span, today, scale)[0]?.start ?? 0) : 0;
  };

  /** For the pen, which keeps the functions of the first drawing. */
  const latest = useRef({ from: scale.from, now });
  useLayoutEffect(() => {
    latest.current = { from: scale.from, now };
  });

  usePen(root, drawnAcross, () => ({
    paint(amount) {
      const { from, now } = latest.current;
      if (!taken.current) setMonth(amount < 1 ? Math.round(from + (now - from) * amount) : null);
    },
    finish() {
      if (!taken.current) setMonth(null);
    },
  }));

  const endOf = (id: string) => {
    const span = tracks.find((track) => track.id === id)?.spans.at(-1);
    return span && 'end' in span ? monthNumber(span.end) : now;
  };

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
            if (!taken.current) setMonth(null);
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
        {text.roles.map(({ track, place, title, period, ahead, points }) => (
          <li
            key={track}
            data-active={active.includes(track) || undefined}
            style={{ '--start': startOf(track) } as CSSProperties}
          >
            <h3>{place}</h3>
            <p className="text-muted">{ahead && endOf(track) >= now ? `${period}, ${ahead}` : period}</p>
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
