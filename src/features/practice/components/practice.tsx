import { type CSSProperties, type ReactNode, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ABOUT_PAGE, addressOf } from '@/config/paths';
import { useLocale } from '@/features/i18n';
import { drawnAcross, drawnDown, usePen } from '@/shared/lib/pen';
import { Mark } from '@/shared/ui/mark';
import type { PracticeText } from '../model/practice-text';
import { STEPS, type StepId, stepAnchor, TEAM, withTeam } from '../model/route';
import { Architecture } from './architecture';
import { Bet } from './bet';
import { Branch } from './branch';
import { Contract } from './contract';
import { Decisions } from './decisions';
import { Merge } from './merge';
import { Refactor } from './refactor';
import { Review } from './review';
import { RouteMap } from './route-map';
import { Ship } from './ship';
import { TaskGraph } from './task-graph';
import { Tracks } from './tracks';

/** Where the middle of the commit of a step is, from its top, in pixels. Each layout puts it somewhere else. */
const commitOf = (step: Element) => {
  const { top, height } = getComputedStyle(step, '::before');
  return Number.parseFloat(top) + Number.parseFloat(height) / 2 || 0;
};

/** What the step says, next to the object that the visitor can handle. */
function Step({ id, text, children }: Readonly<{ id: StepId; text: PracticeText; children: ReactNode }>) {
  const { title, paragraphs } = text.steps[id];
  return (
    <div id={stepAnchor(id)} className="step">
      <div className="step-say">
        <h3>{title}</h3>
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {children}
    </div>
  );
}

/** The line beside the steps, which the pen draws as they are read, filling each commit that it passes. */
function Flow({ children }: Readonly<{ children: ReactNode }>) {
  const flow = useRef<HTMLDivElement>(null);
  usePen(flow, drawnDown, (element) => {
    const steps = [...element.querySelectorAll<HTMLElement>('.step')];
    const team = element.querySelector<HTMLElement>('.team');
    return {
      paint: (amount) => {
        const { top, height } = element.getBoundingClientRect();
        const ahead = steps.map(
          (step) => step.getBoundingClientRect().top - top + commitOf(step) > amount * height,
        );
        const fork = team ? amount * height - (team.getBoundingClientRect().top - top) : 0;
        element.style.setProperty('--ink-drawn', `${amount}`);
        team?.style.setProperty('--fork-drawn', `${Math.max(0, fork)}px`);
        steps.forEach((step, i) => {
          step.toggleAttribute('data-ahead', ahead[i] === true);
        });
      },
      finish: () => {
        element.style.removeProperty('--ink-drawn');
        team?.style.removeProperty('--fork-drawn');
        for (const step of steps) step.removeAttribute('data-ahead');
      },
    };
  });
  return (
    <div ref={flow} className="flow">
      <span className="spine" aria-hidden="true" />
      {children}
    </div>
  );
}

/** How I work, told as one branch: nine commits from an idea to the merge, some of them with a team. */
export function Practice({ text }: Readonly<{ text: PracticeText }>) {
  const { locale } = useLocale();
  const title = useRef<HTMLHeadingElement>(null);
  const [merged, setMerged] = useState(false);
  usePen(title, drawnAcross, (element) => {
    const line = element.querySelector<SVGElement>('svg');
    return {
      paint: (amount) => line?.style.setProperty('clip-path', `inset(-50% ${(1 - amount) * 101}% -50% -1%)`),
      finish: () => line?.removeAttribute('style'),
    };
  });

  const objects: Record<StepId, ReactNode> = {
    test: <Bet text={text.bet} />,
    write: <Decisions text={text.decisions} />,
    architect: <Architecture text={text.architecture} />,
    refactor: <Refactor text={text.refactor} />,
    agree: <Contract text={text.contract} />,
    split: <TaskGraph text={text.tasks} />,
    build: <Tracks text={text.tracks} />,
    review: <Review text={text.review} />,
    ship: <Ship text={text.ship} />,
  };
  const draw = (steps: readonly StepId[]) =>
    steps.map((id) => (
      <Step key={id} id={id} text={text}>
        {objects[id]}
      </Step>
    ));
  const first = STEPS.indexOf(TEAM[0]);

  return (
    <section
      id="practice"
      aria-labelledby="practice-title"
      className="practice"
      style={{ '--ems': text.ems } as CSSProperties}
    >
      <h2 ref={title} id="practice-title" className="practice-title">
        {text.heading}
        <Mark kind="line" />
      </h2>
      <p className="max-w-prose text-lead">{text.lead}</p>
      <RouteMap text={text} />
      <Flow>
        {draw(STEPS.slice(0, first))}
        <div className="team">
          <Branch />
          {draw(STEPS.filter(withTeam))}
        </div>
        {draw(STEPS.slice(STEPS.indexOf(TEAM[1]) + 1))}
      </Flow>
      <Merge text={text.merge} merged={merged} onMerge={() => setMerged(true)}>
        <Link className="link" to={addressOf(ABOUT_PAGE, locale)}>
          {text.merge.proof}
        </Link>
      </Merge>
    </section>
  );
}
