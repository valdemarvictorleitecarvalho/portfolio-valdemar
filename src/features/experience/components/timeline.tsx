import { type CSSProperties, type RefObject, useEffect, useRef } from 'react';
import { locales } from '@/config/locales';
import { useLocale } from '@/features/i18n';
import { type TrackId, tracks } from '../data/tracks';
import type { ExperienceText } from '../model/experience-text';
import { lettering } from '../model/lettering';
import { inTime, type Month, nameOf, type Piece, piecesOf, scaleOf } from '../model/timeline';

type TimelineProps = {
  root: RefObject<HTMLDivElement | null>;
  text: ExperienceText;
  today: Month;
  /** Month under the red line, by its number. */
  month: number;
  active: readonly TrackId[];
  /** The visitor moved the line. */
  onMonth: (month: number) => void;
  /** The visitor arrived at the line with the keyboard. */
  onReach: () => void;
};

/** How long the letters under the red line stay out of order after it moves. */
const STIRRED = 140;

/** Lines of letters in each row. What I do today is the largest. */
const LINES = 4;
const LINES_TODAY = 7;

const at = (start: number, length = 0) => ({ '--start': start, '--length': length }) as CSSProperties;

/** A stretch of time, written with the name of what filled it. */
function Stretch({ name, piece, lines }: Readonly<{ name: string; piece: Piece; lines: number }>) {
  const { words, stirred } = lettering(name, piece.length, lines, piece.ahead);
  return (
    <span
      className="years-piece"
      data-ahead={piece.ahead || undefined}
      style={
        {
          ...at(piece.start, piece.length),
          '--words': `"${words}"`,
          '--stirred': `"${stirred}"`,
        } as CSSProperties
      }
    >
      <i />
    </span>
  );
}

/**
 * The name of the section and the years below it, both filled by the same red line. The line is a native range input,
 * so it can be dragged, touched and moved with the arrows, and it reads out what was going on.
 */
export function Timeline({ root, text, today, month, active, onMonth, onReach }: Readonly<TimelineProps>) {
  const { lang } = locales[useLocale().locale];
  const scale = scaleOf(tracks, today);
  const years = Array.from({ length: (scale.to - scale.from) / 12 }, (_, i) => scale.from / 12 + i);
  const names = active.map((id) => text.names[id]);
  const before = useRef(month);

  useEffect(() => {
    const element = root.current;
    if (!element || before.current === month) return;
    before.current = month;
    element.dataset.moving = '';
    const rest = setTimeout(() => delete element.dataset.moving, STIRRED);
    return () => clearTimeout(rest);
  }, [root, month]);

  return (
    <div
      ref={root}
      className="years"
      style={
        {
          '--ems': text.ems,
          '--line': (month - scale.from + 0.5) / (scale.to - scale.from),
          '--months': scale.to - scale.from,
        } as CSSProperties
      }
    >
      <h2 id="experience-title" className="years-title">
        {text.heading}
      </h2>
      <div aria-hidden="true">
        <p className="years-title years-title-filled">{text.heading}</p>
        <div className="years-scale">
          {years.map((year) => (
            <span key={year} style={at((year * 12 - scale.from) / (scale.to - scale.from))}>
              {year}
            </span>
          ))}
        </div>
        <ul className="years-rows">
          {inTime(tracks).map(({ id, spans }) => {
            const pieces = spans.flatMap((span) => piecesOf(span, today, scale));
            const start = pieces[0]?.start ?? 0;
            const last = pieces.at(-1);
            // After the middle there is more room before the stretch, and today does not cross the name.
            const end = last && start > 0.5 ? last.start + last.length : undefined;
            const lines = id === 'vtex' ? LINES_TODAY : LINES;
            return (
              <li
                key={id}
                data-active={active.includes(id) || undefined}
                style={{ '--lines': lines } as CSSProperties}
              >
                <span className="years-name" data-end={end ? '' : undefined} style={at(end ?? start)}>
                  {text.names[id]}
                </span>
                <span className="years-letters">
                  {pieces.map((piece) => (
                    <Stretch
                      key={piece.start}
                      name={text.names[id].toLocaleUpperCase(lang)}
                      piece={piece}
                      lines={lines}
                    />
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <input
        type="range"
        min={scale.from}
        max={scale.to - 1}
        value={month}
        aria-label={text.month}
        aria-valuetext={`${nameOf(month, lang)}: ${names.join(', ') || text.nothing}`}
        onChange={(event) => onMonth(Number(event.target.value))}
        onFocus={(event) => event.target.matches(':focus-visible') && onReach()}
      />
    </div>
  );
}
