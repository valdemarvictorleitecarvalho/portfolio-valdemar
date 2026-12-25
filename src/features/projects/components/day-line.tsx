import { type CSSProperties, useMemo, useState } from 'react';
import { locales } from '@/config/locales';
import { fill, useLocale } from '@/features/i18n';
import { smoothCurve } from '@/shared/lib/curve';
import { useReducedMotion } from '@/shared/lib/motion';
import { lastBefore } from '../model/glucose';
import type { Curve } from '../model/page';
import './toys.css';
import './curve.css';

/** The height of the drawing, in mg/dL. */
const TOP = 220;
const BOTTOM = 50;
const STEPS = 150;

const percent = (value: number) => `${value.toFixed(2)}%`;

/** One invented day: what the app keeps, first loose and then on the same line. */
export function DayLine({ curve }: Readonly<{ curve: Curve }>) {
  const { locale } = useLocale();
  const { day, meals, goals, words } = curve;
  // Loose first, so the visitor joins them. Where nothing should move, and before the page runs, they arrive joined.
  const reducedMotion = useReducedMotion();
  const [chosen, setJoined] = useState<boolean>();
  const joined = chosen ?? reducedMotion;
  const [hour, setHour] = useState(13);
  const first = day[0]?.[0] ?? 0;
  const last = day.at(-1)?.[0] ?? 24;
  const value = useMemo(() => smoothCurve(day), [day]);
  const x = (at: number) => ((at - first) / (last - first)) * 100;
  const y = (glucose: number) => ((TOP - glucose) / (TOP - BOTTOM)) * 100;
  const hours = Array.from({ length: STEPS + 1 }, (_, i) => first + ((last - first) * i) / STEPS);
  const path = hours.map((at) => `${(x(at) * 10).toFixed(1)} ${(y(value(at)) * 2).toFixed(1)}`).join('L');
  const samples = Array.from({ length: (last - first) * 2 + 1 }, (_, i) => first + i / 2);
  const clock = new Intl.DateTimeFormat(locales[locale].lang, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  });
  const meal = lastBefore(meals, hour);
  const onOneLine = meal ? words.day.after : words.day.before;
  const read = fill(joined ? onOneLine : words.day.loose, {
    time: clock.format(hour * 3_600_000),
    value: `${Math.round(value(hour))}`,
    carbs: `${meal?.carbs ?? ''}`,
    units: `${meal?.units ?? ''}`,
    meal: meal ? (words.day.meals[meal.id]?.name ?? '') : '',
  });
  // A mark near an end would leave the drawing.
  const inside = (at: number) => Math.min(86, Math.max(14, x(at)));

  return (
    <div className="day">
      <p className="toy-tabs">
        <button type="button" className="toy-tab" aria-pressed={!joined} onClick={() => setJoined(false)}>
          {words.day.apart}
        </button>
        <button type="button" className="toy-tab" aria-pressed={joined} onClick={() => setJoined(true)}>
          {words.day.joined}
        </button>
      </p>
      <div className="day-chart" data-joined={joined || undefined} aria-hidden="true">
        {goals.map((goal) => (
          <span key={goal} className="day-goal" style={{ top: percent(y(goal)) }}>
            {goal}
          </span>
        ))}
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M${path}`} />
        </svg>
        {samples.map((at) => (
          <i key={at} className="day-sample" style={{ left: percent(x(at)), top: percent(y(value(at))) }} />
        ))}
        {meals.map(({ id, hour: at, carbs, units }) => (
          <div key={id}>
            <span
              className="day-meal"
              style={{ left: percent(inside(at)), '--joined': (y(value(at)) + 12) / 100 } as CSSProperties}
            >
              <i />
              {fill(words.day.meals[id]?.mark ?? '', { carbs: `${carbs}` })}
            </span>
            <span
              className="day-dose"
              style={{ left: percent(inside(at)), '--joined': (y(value(at)) - 14) / 100 } as CSSProperties}
            >
              {units} {words.day.unit}
            </span>
          </div>
        ))}
        <b className="day-cursor" style={{ left: percent(x(hour)) }} />
      </div>
      <label className="toy-slide">
        {words.day.hours}
        <input
          className="toy-range"
          type="range"
          min={first}
          max={last}
          step={0.25}
          value={hour}
          aria-valuetext={clock.format(hour * 3_600_000)}
          onChange={(event) => setHour(Number(event.target.value))}
        />
      </label>
      <p className="day-read" aria-live="polite">
        {read}
      </p>
      <p className="toy-note">{words.day.note}</p>
    </div>
  );
}
