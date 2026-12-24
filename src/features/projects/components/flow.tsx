import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/features/i18n';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { Drafted } from '@/shared/ui/drafted';
import { type Box, type FlowFormat, FORMATS, layOut, lineBetween, linkId, linksOf } from '../model/flow';
import type { ProjectPage, Scenario } from '../model/page';
import './flow.css';

const FLIGHT = { duration: 620, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'both' } as const;

/** Points of a hexagon around a middle, for the part that the others plug into. */
const hexagon = ({ x, y, halfHeight: r }: Box) =>
  [0, 1, 2, 3, 4, 5]
    .map((i) => {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      return `${(x + r * Math.cos(angle)).toFixed(1)},${(y + r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(' ');

type DrawingProps = {
  flow: NonNullable<ProjectPage['flow']>;
  scenario: Scenario;
  /** How many steps have happened. */
  done: number;
  format: FlowFormat;
};

/** The system as a drawing. It starts dashed, and each part becomes solid when something passes through it. */
function Drawing({ flow, scenario, done, format }: DrawingProps) {
  const token = useRef<SVGGElement>(null);
  const { boxes, height } = useMemo(() => layOut(flow.nodes, format), [flow.nodes, format]);
  const links = useMemo(() => linksOf(flow.scenarios), [flow.scenarios]);
  const boxOf = (id: string) => boxes.find((box) => box.id === id) as Box;
  const happened = scenario.steps.slice(0, done);
  const current = happened.at(-1);
  const line = current && lineBetween(boxOf(current.from), boxOf(current.to));
  // A lost message stops in the middle of the way.
  const reach = current?.lost ? 0.5 : 1;
  const [startX, startY] = [line?.x1 ?? 0, line?.y1 ?? 0];
  const [endX, endY] = [
    startX + ((line?.x2 ?? 0) - startX) * reach,
    startY + ((line?.y2 ?? 0) - startY) * reach,
  ];

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new step flies again, even over the same connection
  useEffect(() => {
    if (!line || prefersReducedMotion()) return;
    const flight = token.current?.animate(
      [
        { transform: `translate(${startX}px, ${startY}px)` },
        { transform: `translate(${endX}px, ${endY}px)` },
      ],
      FLIGHT,
    );
    return () => flight?.cancel();
  }, [done, scenario.id, startX, startY, endX, endY]);

  const reached = new Set(happened.flatMap(({ from, to, lost }) => (lost ? [from] : [from, to])));
  const used = new Set(happened.map(linkId));
  return (
    <svg
      className={`flow-drawing flow-${format}`}
      viewBox={`0 0 ${FORMATS[format].width} ${height}`}
      aria-hidden="true"
    >
      {links.map((link) => {
        const { x1, y1, x2, y2 } = lineBetween(boxOf(link.from), boxOf(link.to));
        const id = linkId(link);
        return (
          <line
            key={id}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            data-on={used.has(id) || undefined}
            data-current={(current && linkId(current) === id) || undefined}
          />
        );
      })}
      {boxes.map((box) => (
        <g key={box.id} data-on={reached.has(box.id) || undefined}>
          {box.core ? (
            <>
              <polygon points={hexagon(box)} />
              <polygon className="flow-core" points={hexagon({ ...box, halfHeight: box.halfHeight - 9 })} />
            </>
          ) : (
            <rect
              x={box.x - box.halfWidth}
              y={box.y - box.halfHeight}
              width={box.halfWidth * 2}
              height={box.halfHeight * 2}
            />
          )}
          <text x={box.x} y={box.y}>
            {flow.nodes.find(({ id }) => id === box.id)?.name}
          </text>
        </g>
      ))}
      {current && (
        <g
          ref={token}
          className="flow-token"
          transform={`translate(${endX} ${endY})`}
          data-lost={current.lost}
        >
          {current.lost ? <path d="M-8 -8L8 8M8 -8L-8 8" /> : <circle r="8" />}
        </g>
      )}
    </svg>
  );
}

/** Lets the visitor follow what happens inside the system, one step at a time, including when something fails. */
export function Flow({ flow }: { flow: NonNullable<ProjectPage['flow']> }) {
  const { work: text } = useLocale().messages;
  const [chosen, setChosen] = useState(flow.scenarios[0]?.id);
  const [done, setDone] = useState(0);
  const scenario = flow.scenarios.find(({ id }) => id === chosen);
  if (!scenario) return null;
  const finished = done === scenario.steps.length;

  return (
    <div className="flow">
      <fieldset className="flow-scenarios">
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
      <Drafted className="flow-board">
        <Drawing flow={flow} scenario={scenario} done={done} format="wide" />
        <Drawing flow={flow} scenario={scenario} done={done} format="tall" />
      </Drafted>
      <div>
        <ol className="flow-steps">
          {scenario.steps.map((step, i) => (
            <li
              key={step.text}
              data-done={i < done || undefined}
              data-lost={step.lost}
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
          {finished ? text.restart : done === 0 ? text.start : text.nextStep}
        </button>
        <p role="status" className="sr-only">
          {scenario.steps[done - 1]?.text}
        </p>
      </div>
    </div>
  );
}
