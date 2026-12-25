import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { fill, useLocale } from '@/features/i18n';
import type { Review } from '../model/page';
import { type Mark, marksOf, stepAt } from '../model/review';
import './review.css';

const circle = 'M8 3C35-1 80 0 96 6c10 5-4 13-40 13S-1 17 1 10C2 5 14 2 40 1';
const strike = 'M0 12C30 9 70 11 100 7';

/** The stroke of the pen over a line. */
function Stroke({ mark }: Readonly<{ mark: Mark }>) {
  if (mark !== 'found' && mark !== 'noise') return null;
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d={mark === 'found' ? circle : strike} />
    </svg>
  );
}

/** A sentence with its numbers in red. */
function Sentence({ template, values }: { template: string; values: Record<string, string> }) {
  return template.split(/\{(\w+)\}/).map((piece, i) =>
    i % 2 && piece !== 'tool' ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the pieces of one sentence never move
      <b key={i}>{values[piece]}</b>
    ) : (
      (values[piece] ?? piece)
    ),
  );
}

/**
 * One pull request on a stage that stays while the reader goes through the steps. The scroll is its clock, and the
 * stations jump to a step. In a window too short to hold it, it does not stay, and only the stations move it.
 */
export function ReviewStage({ review }: Readonly<{ review: Review }>) {
  const { work: text } = useLocale().messages;
  const [chosen, setChosen] = useState(0);
  const [step, setStep] = useState(0);
  const [tool, setTool] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scenario = review.scenarios[chosen] ?? review.scenarios[0];
  const count = scenario?.steps.length ?? 1;

  /** Where the pinned stage starts, and how far the page goes while it stays. */
  const pinned = useCallback(() => {
    if (!track.current || !stage.current) return { top: 0, range: 0 };
    const style = getComputedStyle(stage.current);
    if (style.position !== 'sticky') return { top: 0, range: 0 };
    return {
      top: Number.parseFloat(style.top),
      range: track.current.offsetHeight - stage.current.offsetHeight,
    };
  }, []);

  useEffect(() => {
    const read = () => {
      const { top, range } = pinned();
      if (range > 0 && track.current)
        setStep(stepAt((top - track.current.getBoundingClientRect().top) / range, count));
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, [count, pinned]);

  const goTo = (next: number) => {
    const { top, range } = pinned();
    if (range <= 0 || !track.current) return setStep(next);
    const start = track.current.getBoundingClientRect().top + scrollY - top;
    scrollTo({ top: start + (range * (next + 0.5)) / count, behavior: 'instant' });
    setStep(next);
  };

  const current = scenario?.steps[Math.min(step, count - 1)];
  const reviewer = review.tools[tool] ?? review.tools[0];
  if (!scenario || !current || !reviewer) return null;
  const { drawing, queued, message, sweep, judged } = current.moment;
  const { words } = review;
  const marks = marksOf(review.code, reviewer);
  const defects = review.code.filter(({ defect }) => defect).length;

  return (
    <div ref={track} className="review-track" style={{ '--steps': count } as CSSProperties}>
      <div ref={stage} className="review-stage">
        <div className="review-telling">
          <fieldset className="review-scenarios">
            <legend className="sr-only">{text.scenario}</legend>
            {review.scenarios.map(({ id, name }, i) => (
              <label key={id} className="choice">
                <input
                  type="radio"
                  name="scenario"
                  className="sr-only"
                  checked={i === chosen}
                  onChange={() => {
                    setChosen(i);
                    setStep(0);
                    const { top, range } = pinned();
                    if (range > 0 && track.current)
                      scrollTo({
                        top: track.current.getBoundingClientRect().top + scrollY - top,
                        behavior: 'instant',
                      });
                  }}
                />
                {name}
              </label>
            ))}
          </fieldset>
          <ol className="review-stations">
            {scenario.steps.map((each, i) => (
              <li key={each.text}>
                <button
                  type="button"
                  className="press"
                  aria-current={i === step ? 'step' : undefined}
                  data-done={i < step || undefined}
                  onClick={() => goTo(i)}
                >
                  {i + 1}
                  <span className="sr-only">. {each.text}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="review-step" aria-live="polite">
            {current.text}
          </p>
        </div>

        <div className="review-desk">
          <div
            className="review-sheet"
            data-drawing={drawing || undefined}
            data-queued={queued || undefined}
            data-message={message}
            data-judged={judged || undefined}
          >
            <p className="review-head">
              <strong>{words.sheet}</strong> <span>{words.repository}</span>
            </p>
            <div className="review-code">
              {review.code.map(({ line, defect }, i) => {
                const mark = marks[i];
                return (
                  <span
                    key={`${line}-${defect}`}
                    className="review-row"
                    style={{ '--i': i } as CSSProperties}
                  >
                    <code style={{ '--indent': `${line.search(/\S/)}ch` } as CSSProperties}>
                      <span className="review-line">{line}</span>
                      <Stroke mark={mark} />
                    </code>
                    <span className="review-tag" data-mark={mark}>
                      {mark && { found: defect, passed: words.passed, noise: words.noise }[mark]}
                    </span>
                  </span>
                );
              })}
            </div>
            <p className="review-message" aria-hidden={!message}>
              {fill(words.commented, { tool: reviewer.name })}
            </p>
            {sweep && <span className="review-sweep" aria-hidden="true" />}
          </div>

          <div className="review-verdict" data-on={judged || undefined}>
            <fieldset>
              <legend className="sr-only">{words.tool}</legend>
              {review.tools.map(({ name }, i) => (
                <label key={name} className="choice">
                  <input
                    type="radio"
                    name="tool"
                    className="sr-only"
                    checked={i === tool}
                    onChange={() => setTool(i)}
                  />
                  {words.tool} {name}
                </label>
              ))}
            </fieldset>
            <p role="status" className="review-score">
              <Sentence
                template={words.score}
                values={{
                  tool: reviewer.name,
                  found: `${reviewer.found.length}`,
                  all: `${defects}`,
                  noise: `${reviewer.noise.length}`,
                }}
              />
            </p>
            <p className="text-muted text-small">{words.sample}</p>
          </div>
        </div>
      </div>

      {/* Every step, for a page without scripts, which cannot move the stage. */}
      <noscript>
        {review.scenarios.map(({ id, name, steps }) => (
          <div key={id} className="review-written">
            <h3 className="font-heading font-strong text-heading">{name}</h3>
            <ol>
              {steps.map((each) => (
                <li key={each.text}>{each.text}</li>
              ))}
            </ol>
          </div>
        ))}
      </noscript>
    </div>
  );
}
