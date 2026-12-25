import { useState } from 'react';
import { useLocale } from '@/features/i18n';
import { tracePath } from '../model/glucose';
import type { ProjectPage } from '../model/page';
import './curve.css';

const SIZE = { width: 600, height: 240 };

/** What goes between the parts of the system, drawn as one line that moves a step at a time. */
export function SensorTrace({ flow }: Readonly<{ flow: NonNullable<ProjectPage['flow']> }>) {
  const { work: text } = useLocale().messages;
  const [chosen, setChosen] = useState(flow.scenarios[0]?.id);
  const [done, setDone] = useState(0);
  const scenario = flow.scenarios.find(({ id }) => id === chosen);
  if (!scenario) return null;
  const finished = done === scenario.steps.length;
  const lane = (id: string) => flow.nodes.findIndex((node) => node.id === id);
  const pieces = tracePath(
    scenario.steps.map((step) => ({ ...step, from: lane(step.from), to: lane(step.to) })),
    SIZE,
    flow.nodes.length,
  );
  const happened = (lost: boolean) =>
    pieces.filter((_, i) => i < done && Boolean(scenario.steps[i]?.lost) === lost).join('');

  const goOn = done === 0 ? text.start : text.nextStep;
  return (
    <div className="trace">
      <fieldset className="trace-scenarios">
        <legend className="sr-only">{text.scenario}</legend>
        {flow.scenarios.map(({ id, name }) => (
          <label key={id} className="choice">
            <input
              type="radio"
              name="scenario"
              className="sr-only"
              checked={id === chosen}
              onChange={() => {
                setChosen(id);
                setDone(0);
              }}
            />
            {name}
          </label>
        ))}
      </fieldset>
      <div className="trace-board" aria-hidden="true">
        <ul>
          {flow.nodes.map(({ id, name }) => (
            <li key={id}>{name}</li>
          ))}
        </ul>
        <svg
          className="trace-drawing"
          viewBox={`0 0 ${SIZE.width} ${SIZE.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {flow.nodes.map(({ id }, i) => (
            <path
              key={id}
              className="trace-lane"
              d={`M0 ${((i + 0.5) * SIZE.height) / flow.nodes.length}H${SIZE.width}`}
            />
          ))}
          <path className="trace-ahead" d={pieces.join('')} />
          <path className="trace-done" d={happened(false)} />
          <path className="trace-lost" d={happened(true)} />
        </svg>
      </div>
      <ol className="trace-steps">
        {scenario.steps.map((step, i) => (
          <li
            key={step.text}
            data-done={i < done || undefined}
            aria-current={i === done - 1 ? 'step' : undefined}
          >
            {step.text}
          </li>
        ))}
      </ol>
      <button
        type="button"
        className={`word press mt-6 ${finished ? 'word-quiet' : ''}`}
        onClick={() => setDone(finished ? 0 : done + 1)}
      >
        {finished ? text.restart : goOn}
      </button>
      {/* Without scripts no other scenario can be chosen, so they are all written. */}
      {flow.scenarios.slice(1).map(({ id, name, steps }) => (
        <div key={id} className="trace-unchosen">
          <p>{name}</p>
          <ol className="trace-steps">
            {steps.map((step) => (
              <li key={step.text}>{step.text}</li>
            ))}
          </ol>
        </div>
      ))}
      <p role="status" className="sr-only">
        {scenario.steps[done - 1]?.text}
      </p>
    </div>
  );
}
