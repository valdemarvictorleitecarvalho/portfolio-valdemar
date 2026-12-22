import type { CSSProperties } from 'react';
import { locales } from '@/config/locales';
import { useLocale } from '@/features/i18n';
import { tracks } from '../data/tracks';
import type { ExperienceText } from '../model/experience-text';
import { type Month, nameOf, piecesOf, scaleOf } from '../model/timeline';

type TimelineProps = {
  text: ExperienceText;
  today: Month;
  /** Month under the red line, by its number. */
  month: number;
  active: readonly string[];
  onMonth: (month: number) => void;
};

const at = (start: number, length = 0) => ({ '--start': start, '--length': length }) as CSSProperties;

/**
 * The years as a dimension line: each stretch is as long as the time it took. The red line is a native range
 * input, so it can be dragged, touched and moved with the arrows, and it reads out what was going on.
 */
export function Timeline({ text, today, month, active, onMonth }: TimelineProps) {
  const { lang } = locales[useLocale().locale];
  const scale = scaleOf(tracks, today);
  const months = scale.to - scale.from;
  const years = Array.from({ length: months / 12 }, (_, i) => scale.from / 12 + i);
  const position = (month - scale.from + 0.5) / months;
  const names = active.map((id) => text.names[id as keyof typeof text.names]);

  return (
    <div className="timeline">
      <div aria-hidden="true">
        <div className="timeline-years">
          {years.map((year) => (
            <span key={year} style={at((year * 12 - scale.from) / months)}>
              {year}
            </span>
          ))}
        </div>
        <ul>
          {tracks.map(({ id, spans }) => {
            const pieces = spans.flatMap((span) => piecesOf(span, today, scale));
            const first = pieces[0]?.start ?? 0;
            const last = pieces.at(-1);
            // Near the right edge a name has more room on the other side.
            const end = first > 0.5 && last ? last.start + last.length : undefined;
            return (
              <li key={id} className="timeline-track" data-active={active.includes(id) || undefined}>
                <span className="timeline-name" data-end={end ? '' : undefined} style={at(end ?? first)}>
                  {text.names[id]}
                </span>
                {pieces.map((piece) => (
                  <span
                    key={piece.start}
                    className="timeline-piece"
                    data-ahead={piece.ahead || undefined}
                    style={at(piece.start, piece.length)}
                  />
                ))}
              </li>
            );
          })}
        </ul>
        <p className="timeline-month" style={at(position)}>
          <span>{nameOf(month, lang, 'short')}</span>
        </p>
      </div>
      <input
        type="range"
        min={scale.from}
        max={scale.to - 1}
        value={month}
        aria-label={text.month}
        aria-valuetext={`${nameOf(month, lang)}: ${names.join(', ') || text.nothing}`}
        onChange={(event) => onMonth(Number(event.target.value))}
      />
    </div>
  );
}
