import { useRef } from 'react';
import type { Point } from '@/shared/lib/projection';
import { easeOut, ramp } from '../model/timing';
import { at, useFrame } from './layer';

/** How far down the button is around a press: it goes down before it and comes back after. */
const pressedAt = (now: number, press: number) =>
  now < press ? ramp(now, press - 0.08, 0.08) : 1 - ramp(now, press, 0.16);

/** How long the ring of a press is there. */
const RING = 0.42;

type PointerProps = {
  /** Where it is on the stage. */
  place: (now: number) => Point;
  presses: readonly number[];
  /** A finger for an app of a phone, and an arrow for the others. */
  finger?: boolean;
};

/** The hand that uses the app while nobody else does. */
export function Pointer({ place, presses, finger = false }: Readonly<PointerProps>) {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  useFrame((now) => {
    if (!root.current || !ring.current) return;
    const { x, y } = place(now);
    const press = presses.find((moment) => now >= moment - 0.08 && now < moment + RING);
    const down = press === undefined ? 0 : pressedAt(now, press);
    root.current.style.transform = at(x, y, 1 - down * (finger ? 0.24 : 0.14));
    const opened = press === undefined || now < press ? 0 : ramp(now, press, RING, easeOut);
    ring.current.style.opacity = opened ? `${1 - opened}` : '0';
    ring.current.style.transform = `scale(${0.4 + opened * 0.9})`;
  });
  return (
    <div ref={root} className="demo-pointer">
      {finger ? (
        <span className="demo-finger" />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 2l15 11.2-6.7 1L15.8 21l-3 1.3-3.3-6.9L4.7 20z" />
        </svg>
      )}
      <span ref={ring} className="demo-ring" />
    </div>
  );
}
