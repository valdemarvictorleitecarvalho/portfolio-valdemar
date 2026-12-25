import { type CSSProperties, type KeyboardEvent, type ReactNode, useContext, useRef } from 'react';
import type { View } from '../model/clock';
import { goToStep, type Score, scrub } from '../model/player';
import type { MarkKind } from '../model/scene';
import { linear } from '../model/timing';
import { ClockContext, useFrame } from './layer';
import './timeline.css';

/** How far one arrow of the keyboard goes, in seconds. */
const ARROW = 0.5;

/** The curve of the day as a path in a box of 1000 by 40, which stretches to the space it has. */
function pathOf(curve: (now: number) => number, duration: number) {
  const points = Array.from({ length: 401 }, (_, i) => {
    const part = i / 400;
    return `${(part * 1000).toFixed(1)} ${(33 - curve(part * duration) * 27).toFixed(1)}`;
  });
  return `M${points.join('L')}`;
}

/** What marks the moment on the line. Without one here, it is a dot. */
const HEADS: Partial<Record<MarkKind, ReactNode>> = {
  lens: (
    <svg viewBox="-16 -16 32 32" aria-hidden="true">
      <circle r="9" />
      <path d="M0 -14V-6M0 6V14M-14 0H-6M6 0H14" />
    </svg>
  ),
  cut: (
    <svg className="demo-blade" viewBox="-16 -16 32 32" aria-hidden="true">
      <path d="M-7 13L7 -13" />
    </svg>
  ),
};

type TimelineProps = {
  score: Score;
  view: View;
  kind: MarkKind;
  /** Height of the line at each moment, from 0 to 1, when the time has the shape of what is told. */
  curve?: (now: number) => number;
  /** Names of the steps, in order. */
  steps: readonly string[];
  label: string;
  /** While there is nothing to show at any moment. */
  disabled: boolean;
};

/**
 * The time of the demonstration as a line of the drawing: a dimension measured in steps, or the curve of a day. It can
 * be dragged, like the line of the years in the experience section.
 */
export function Timeline({ score, view, kind, curve, steps, label, disabled }: Readonly<TimelineProps>) {
  const clock = useContext(ClockContext);
  const input = useRef<HTMLInputElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const done = useRef<SVGSVGElement>(null);
  const pieces = useRef<(HTMLSpanElement | null)[]>([]);
  const { duration, presses } = score;
  const ends = score.steps.map((start, i) => [start, score.steps[i + 1] ?? duration] as const);
  const place = (now: number) => ({ '--at': now / duration }) as CSSProperties;

  useFrame((now) => {
    const part = now / duration;
    if (input.current) input.current.value = `${now}`;
    if (head.current)
      head.current.style.transform = `translate(${part * 100}%, ${curve ? 13 - curve(now) * 27 : 0}px)`;
    if (done.current) done.current.style.clipPath = `inset(-8px ${(1 - part) * 100}% -8px 0)`;
    for (const [i, [start, end]] of ends.entries()) {
      const piece = pieces.current[i];
      if (piece) piece.style.transform = `scaleX(${linear((now - start) / (end - start))})`;
    }
  });

  const hold = () => {
    clock?.change((moment) => ({ ...moment, held: true }));
    const release = () => {
      removeEventListener('pointerup', release);
      removeEventListener('pointercancel', release);
      clock?.change((moment) => ({ ...moment, held: false }));
    };
    // On the window, because the finger can leave the line before it is lifted.
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
  };
  const go = (to: number) => clock?.change((moment) => scrub(score, moment, to));
  const onKeyDown = (event: KeyboardEvent) => {
    const now = clock?.get().now ?? 0;
    const to = {
      ArrowLeft: now - ARROW,
      ArrowDown: now - ARROW,
      ArrowRight: now + ARROW,
      ArrowUp: now + ARROW,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    go(to);
  };

  return (
    <div className="demo-time" data-kind={kind}>
      <div className="demo-line">
        {curve ? (
          [undefined, done].map((ref, i) => (
            <svg
              key={ref ? 'done' : 'ahead'}
              ref={ref}
              className="demo-curve"
              data-done={i === 1 || undefined}
              viewBox="0 0 1000 40"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d={pathOf(curve, duration)} />
            </svg>
          ))
        ) : (
          <>
            <span className="demo-ahead" />
            {ends.map(([start, end], i) => (
              <span
                key={start}
                ref={(piece) => {
                  pieces.current[i] = piece;
                }}
                className="demo-piece"
                data-on={(i === view.step && !view.over) || undefined}
                style={{ ...place(start), '--length': (end - start) / duration } as CSSProperties}
              />
            ))}
            {presses.map(({ at }) => (
              <span key={at} className="demo-press" style={place(at)} />
            ))}
          </>
        )}
        {[...score.steps, duration].map((moment) => (
          <span key={moment} className="demo-tick" style={place(moment)} />
        ))}
        <input
          ref={input}
          type="range"
          disabled={disabled}
          min={0}
          max={duration}
          step={0.05}
          defaultValue={duration}
          aria-label={label}
          aria-valuetext={steps[view.step]}
          onPointerDown={hold}
          onKeyDown={onKeyDown}
          onChange={(event) => go(event.target.valueAsNumber)}
        />
        <div ref={head} className="demo-head" aria-hidden="true">
          {HEADS[kind] ?? <span />}
        </div>
      </div>
      {steps.map((name, i) => (
        <button
          key={name}
          type="button"
          disabled={disabled}
          className="demo-step"
          style={place(score.steps[i] ?? 0)}
          aria-current={i === view.step && !view.over ? 'step' : undefined}
          onClick={() => clock?.change((moment) => goToStep(score, moment, i))}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
