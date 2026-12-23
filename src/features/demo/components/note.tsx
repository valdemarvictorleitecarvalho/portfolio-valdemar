import { Fragment, type ReactNode, useRef } from 'react';
import type { Point } from '@/shared/lib/projection';
import { leaderPath } from '../model/leader';
import type { Layout, NoteFacts } from '../model/scene';
import { easeInOut, ramp } from '../model/timing';
import { useFrame, within } from './layer';
import { Mark, type MarkKind } from './mark';

const LEAVING = 0.3;
/** Space between the end of the words and the start of the line. */
const GAP = 12;

/** Where the last word of an explanation ends, inside its box. */
function endOf(text: HTMLElement): Point {
  const last = text.lastElementChild as HTMLElement | null;
  if (!last) return { x: 0, y: 0 };
  return { x: last.offsetLeft + last.offsetWidth, y: last.offsetTop + last.offsetHeight / 2 };
}

/** What the visitor has to do, next to the same mark that is on the app. */
export function Instruction({ kind, children }: { kind: MarkKind; children: ReactNode }) {
  return (
    <span className="demo-instruction">
      <span className="demo-legend">
        <Mark kind={kind} />
      </span>
      {children}
    </span>
  );
}

type NoteProps = NoteFacts & {
  text: string;
  kind: MarkKind;
  layout: Layout;
  size: { width: number; height: number };
  /** What to do now, when the visitor is the one who presses. */
  instruction?: string;
};

/** An explanation in the margin. Its words arrive one by one, and then a red line goes to what it talks about. */
export function Note({ from, until, at, target, text, kind, layout, size, instruction }: NoteProps) {
  const root = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  const line = useRef<SVGSVGElement>(null);
  const textEnd = useRef<Point>(undefined);
  const [left, top, width] = at;

  useFrame((now) => {
    const [box, svg] = [root.current, line.current];
    if (!box || !svg || !words.current) return;
    const visible = within(now, [from, until + LEAVING]);
    box.style.display = svg.style.display = visible ? '' : 'none';
    if (!visible) {
      textEnd.current = undefined;
      return;
    }
    // Asked once each time it appears. Asking on every frame would make the browser lay the page out again.
    textEnd.current ??= endOf(words.current);

    const leaving = ramp(now, until, 0.25, easeInOut);
    [...words.current.children].forEach((word, i) => {
      const arrived = ramp(now, from + i * 0.045, 0.4);
      (word as HTMLElement).style.opacity = `${arrived * (1 - leaving)}`;
      (word as HTMLElement).style.transform = `translateY(${(1 - arrived) * 12}px)`;
    });

    const end = target(now);
    const { x, y } = textEnd.current;
    const start = { x: left + x + GAP, y: top + y };
    svg.querySelector('path')?.setAttribute('d', leaderPath(start, end, kind === 'pen', layout, size.width));
    const drawn = ramp(now, from + 0.35, 0.45, easeInOut);
    svg.style.clipPath =
      layout === 'wide'
        ? `inset(-20px ${(1 - drawn) * (size.width - start.x)}px -20px 0)`
        : `inset(0 -20px ${(1 - drawn) * (size.height - start.y)}px -20px)`;
    svg.style.opacity = `${1 - leaving}`;
    const dot = svg.querySelector('circle');
    dot?.setAttribute('transform', `translate(${end.x} ${end.y})`);
    dot?.setAttribute('opacity', `${ramp(now, from + 0.7, 0.15)}`);
  });

  return (
    <>
      <div ref={root} className="demo-note" style={{ left, top, width }}>
        <p ref={words} className="demo-words">
          {text.split(' ').map((word, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the words of a text never change place
            <Fragment key={i}>
              <span className="demo-word">{word}</span>{' '}
            </Fragment>
          ))}
        </p>
        {instruction && <Instruction kind={kind}>{instruction}</Instruction>}
      </div>
      <svg ref={line} className="demo-leader" width={size.width} height={size.height} aria-hidden="true">
        <path />
        <circle r="6" />
      </svg>
    </>
  );
}
