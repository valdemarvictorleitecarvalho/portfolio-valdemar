import {
  type CSSProperties,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useReducedMotion } from '@/shared/lib/motion';
import { useNear } from '@/shared/lib/near';
import { runWhileVisible } from '@/shared/lib/visible-loop';
import { Icon } from '@/shared/ui/icon';
import { type Clock, createClock } from '../model/clock';
import { isOver, jump, type Score, toggle } from '../model/player';
import { createTurns } from '../model/turns';
import { ClockContext, type Pose, useFrame } from './layer';
import './vignette.css';

const never = () => () => {};

/** The decisions are close to each other, and three drawings at once would explain nothing. */
const turns = createTurns<Clock>();

/** A clock at the first moment, so the drawing is never seen finished before it starts. */
function startingClock(score: Score): Clock {
  const clock = createClock(score);
  clock.change((moment) => jump(score, { ...moment, playing: true }, 0));
  return clock;
}

type VignetteProps = {
  /** Size of the drawing, in its own pixels. */
  size: readonly [width: number, height: number];
  /** Up to four seconds, so it ends before anyone would need to stop it. */
  duration: number;
  /** Name of the control that plays it again. */
  again: string;
  children: ReactNode;
};

/**
 * A small drawing next to a text, which moves once when it is seen. It is written as its last picture: that is what
 * the page has without JavaScript and with reduced motion, and what stays after it moves. The text already says
 * everything, so for a screen reader the drawing is not there.
 */
export function Vignette({ size: [width, height], duration, again, children }: VignetteProps) {
  const reducedMotion = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const near = useNear(root, !reducedMotion);
  const score = useMemo<Score>(() => ({ duration, steps: [0], presses: [] }), [duration]);
  const clock = useMemo<Clock | undefined>(
    () => (near && !reducedMotion ? startingClock(score) : undefined),
    [score, near, reducedMotion],
  );
  const over = useSyncExternalStore(
    clock?.subscribe ?? never,
    () => clock?.view().over ?? false,
    () => false,
  );

  useEffect(() => {
    const element = root.current;
    if (!element || !clock) return;
    let seen = false;
    const stop = runWhileVisible(element, (_, step) => {
      if (isOver(score, clock.get())) turns.leave(clock);
      else if (seen && turns.take(clock)) clock.tick(step);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        const ratio = entries.at(-1)?.intersectionRatio ?? 0;
        if (ratio >= 0.8) seen = true;
        if (!ratio) turns.leave(clock);
      },
      { threshold: [0, 0.8] },
    );
    observer.observe(element);
    return () => {
      stop();
      observer.disconnect();
      turns.leave(clock);
    };
  }, [clock, score]);

  return (
    <div
      ref={root}
      className="vignette"
      data-moving={clock && ''}
      style={{ '--width': `${width}px` } as CSSProperties}
    >
      <ClockContext value={clock}>
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {children}
        </svg>
      </ClockContext>
      {clock && (
        <button
          type="button"
          className="vignette-again press"
          aria-label={again}
          data-on={over || undefined}
          onClick={() => {
            turns.interrupt(clock);
            clock.change((moment) => toggle(score, moment));
          }}
        >
          <Icon name="again" />
        </button>
      )}
    </div>
  );
}

/** A piece of a vignette. Its last pose has to be where it is drawn, which is what the still picture shows. */
export function Part({
  pose,
  className,
  children,
}: {
  pose: (now: number) => Pick<Pose, 'transform' | 'opacity'>;
  className?: string;
  children: ReactNode;
}) {
  const element = useRef<SVGGElement>(null);
  useFrame((now) => {
    if (!element.current) return;
    const { transform = '', opacity = '' } = pose(now);
    element.current.style.transform = transform;
    element.current.style.opacity = `${opacity}`;
  });
  return (
    <g ref={element} className={className} data-part="">
      {children}
    </g>
  );
}

type RevealProps = {
  /** How much of it is drawn at each moment, from 0 to 1. */
  drawn: (now: number) => number;
  /** From where to where the pen goes, from left to right. */
  from: number;
  to: number;
  children: ReactNode;
};

/** Lines that are drawn from left to right, as by a pen. */
export function Reveal({ drawn, from, to, children }: RevealProps) {
  const id = useId();
  const cut = useRef<SVGRectElement>(null);
  const width = to - from + 16;
  const moving = useContext(ClockContext) !== undefined;
  useFrame((now) => {
    // Far enough to the left at the start, or the round end of a line would be seen before it is drawn.
    cut.current?.setAttribute('transform', `translate(${((drawn(now) - 1) * width).toFixed(1)} 0)`);
  });
  if (!moving) return <g>{children}</g>;
  return (
    <>
      <clipPath id={id}>
        <rect ref={cut} x={from - 8} y={-100} width={width} height={600} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  );
}

/** Grows something from a point of the drawing, in one direction or in both. */
export const grow = (x: number, y: number, across: number, down = across) =>
  `translate(${x}px, ${y}px) scale(${across}, ${down}) translate(${-x}px, ${-y}px)`;

/** Moves something away from where it is drawn. With zeros it is in its place. */
export const shift = (x: number, y: number, turn = 0) =>
  `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${turn.toFixed(2)}deg)`;
