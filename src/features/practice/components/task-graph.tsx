import { type KeyboardEvent, useEffect, useState } from 'react';
import { fill } from '@/features/i18n';
import { tasks } from '../data/tasks';
import type { PracticeText } from '../model/practice-text';
import { graph } from '../model/tasks';

const GRAPHS = { wide: graph(tasks, 'wide'), tall: graph(tasks, 'tall') };
const MILESTONES = [...new Set(tasks.map((task) => task.milestone))].sort((a, b) => a - b);

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

type DrawingProps = {
  shape: keyof typeof GRAPHS;
  chosen: string | null;
  label: string;
  onChoose: (id: string) => void;
};

/** One drawing of the plan. It is a single stop for the Tab key, and the arrows go from task to task. */
function Drawing({ shape, chosen, label, onChoose }: Readonly<DrawingProps>) {
  const { points, width, height } = GRAPHS[shape];
  // Without JavaScript the drawing is only read, so it takes no focus until it can answer.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const byId = new Map(points.map((point) => [point.task.id, point]));
  const current = chosen ?? tasks[0]?.id;
  const waited = new Set(chosen ? byId.get(chosen)?.task.after : []);

  function move(event: KeyboardEvent<SVGElement>, from: number) {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = points.at((from + step) % points.length);
    if (!next) return;
    onChoose(next.task.id);
    event.currentTarget.ownerSVGElement?.querySelector<SVGElement>(`[data-id="${next.task.id}"]`)?.focus();
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a drawing has no element of its own for a group
    <svg className={`graph-${shape}`} viewBox={`0 0 ${width} ${height}`} role="group" aria-label={label}>
      {points.flatMap(({ task, x, y }) =>
        task.after.map((id) => {
          const from = byId.get(id);
          if (!from) return null;
          const middle =
            shape === 'wide'
              ? [(from.x + x) / 2, from.y, (from.x + x) / 2, y]
              : [from.x, (from.y + y) / 2, x, (from.y + y) / 2];
          return (
            <path
              key={`${id}-${task.id}`}
              data-hot={task.id === chosen || undefined}
              d={`M${from.x} ${from.y}C${middle.join(' ')} ${x} ${y}`}
            />
          );
        }),
      )}
      {points.map(({ task, x, y }, i) => (
        // biome-ignore lint/a11y/useSemanticElements: a point of a drawing cannot be a button element
        <circle
          key={task.id}
          data-id={task.id}
          data-done={task.done || undefined}
          data-hot={task.id === chosen || waited.has(task.id) || undefined}
          cx={x}
          cy={y}
          r={9}
          role="button"
          aria-label={task.id}
          aria-pressed={task.id === chosen}
          tabIndex={live && task.id === current ? 0 : -1}
          onClick={() => onChoose(task.id)}
          onFocus={() => onChoose(task.id)}
          onPointerEnter={(event) => event.pointerType === 'mouse' && onChoose(task.id)}
          onKeyDown={(event) => move(event, i)}
        />
      ))}
    </svg>
  );
}

/** The backlog as what waits for what, and the rhythm of the team below it. */
export function TaskGraph({ text }: Readonly<{ text: PracticeText['tasks'] }>) {
  const [chosen, setChosen] = useState<string | null>(null);
  const task = tasks.find(({ id }) => id === chosen);
  const about = (chosen: (typeof tasks)[number]) =>
    fill(chosen.after.length ? text.waits : text.free, { task: chosen.id, others: chosen.after.join(', ') });
  const said = task ? about(task) : text.hint;
  const { width } = GRAPHS.wide;

  return (
    <div className="graph">
      <p className="graph-tracks">
        <span>{text.github}</span>
        <span>{text.platform}</span>
      </p>
      <p className="graph-milestones" aria-label={text.milestones} role="img">
        {MILESTONES.map((milestone, i) => (
          <span
            key={milestone}
            style={{ left: `${(i / MILESTONES.length) * ((width + 26) / width) * 100}%` }}
          >
            M{milestone}
          </span>
        ))}
      </p>
      <Drawing shape="wide" chosen={chosen} label={text.picture} onChoose={setChosen} />
      <Drawing shape="tall" chosen={chosen} label={text.picture} onChoose={setChosen} />
      <p className="font-strong needs-script" aria-live="polite">
        {said}
      </p>
      <p className="rhythm" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a week is its position
          <i key={i} />
        ))}
      </p>
      <p>{text.rhythm}</p>
    </div>
  );
}
