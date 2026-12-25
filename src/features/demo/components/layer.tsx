import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
} from 'react';
import type { Clock } from '../model/clock';
import type { Rect } from '../model/states';

/** Lets any part of the stage follow the time without receiving it as a property. */
export const ClockContext = createContext<Clock | undefined>(undefined);

/** Calls `paint` at every moment of the demonstration around it, before the browser draws. */
export function useFrame(paint: (now: number) => void): void {
  const clock = useContext(ClockContext);
  const latest = useRef(paint);
  useLayoutEffect(() => {
    latest.current = paint;
  });
  useLayoutEffect(() => clock?.paint((now) => latest.current(now)), [clock]);
}

/** The only properties that move, because the browser changes them without laying the page out again. */
export type Pose = Pick<CSSProperties, 'transform' | 'opacity' | 'clipPath'>;

/** Moves something to a place of the stage. In two dimensions, so the browser draws the text again at each size. */
export const at = (x: number, y: number, scale = 1) => `translate(${x}px, ${y}px) scale(${scale})`;

/** Whether a moment is between two others. Without the second one, it lasts until the end. */
export const within = (
  now: number,
  [from, until = Number.POSITIVE_INFINITY]: readonly [from: number, until?: number],
) => now >= from && now < until;

type LayerProps = {
  className?: string;
  style?: CSSProperties;
  /** When it is on the stage: from a moment, and until another. */
  show?: readonly [from: number, until?: number];
  /** Where it is at each moment. It has to depend on nothing else. */
  pose?: (now: number) => Pose;
  children?: ReactNode;
};

/** A part of the stage that follows the clock. */
export function Layer({ className = '', style, show, pose, children }: Readonly<LayerProps>) {
  const element = useRef<HTMLDivElement>(null);
  useFrame((now) => {
    const target = element.current;
    if (!target) return;
    const visible = !show || within(now, show);
    target.style.display = visible ? '' : 'none';
    if (!visible || !pose) return;
    const { transform = '', opacity = '', clipPath = '' } = pose(now);
    target.style.transform = transform;
    target.style.opacity = `${opacity}`;
    target.style.clipPath = clipPath;
  });
  return (
    <div ref={element} className={`demo-layer ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Position and size of a box, in the pixels of what it is in. */
export const boxed = ([left, top, width, height]: Rect): CSSProperties => ({ left, top, width, height });
