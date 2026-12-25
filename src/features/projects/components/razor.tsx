import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { usePen } from '@/shared/lib/pen';
import { razorDrawn, reached } from '../model/cut';
import type { Cut } from '../model/page';
import './cut.css';

const STEPS = 1000;

/**
 * A long address that the reader cuts into a short link, and the lens that shows where the link leads. The scroll moves
 * the blade until the reader takes it. Before the pen, the address is whole and the link is already under it.
 */
export function Razor({ cut, code }: Readonly<{ cut: Cut; code: string }>) {
  const { words, long, domain } = cut;
  const root = useRef<HTMLDivElement>(null);
  const address = useRef<HTMLParagraphElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const peek = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const [open, setOpen] = useState(false);

  const slice = (amount: number) => {
    const letters = [...(address.current?.children ?? [])] as HTMLElement[];
    const passed = reached(amount, letters.length);
    letters.forEach((letter, i) => {
      letter.toggleAttribute('data-fallen', i < passed);
      letter.toggleAttribute('data-next', i === passed && passed > 0);
    });
    root.current?.toggleAttribute('data-whole', passed < letters.length);
    if (slider.current) slider.current.value = `${amount * STEPS}`;
  };

  usePen(address, razorDrawn, () => ({
    paint: (amount) => {
      if (!held.current) slice(amount);
    },
    // A reader who asks for less motion, after the pen ran, finds the cut made.
    finish: () => slice(1),
  }));

  // Who asks for less motion has no pen, and finds the cut made.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only once, when the page comes to life
  useEffect(() => {
    if (prefersReducedMotion()) slice(1);
  }, []);

  const look = ({ clientX, clientY }: PointerEvent) => {
    const element = peek.current;
    if (!element || open) return;
    const box = element.getBoundingClientRect();
    element.style.setProperty('--x', `${clientX - box.left}px`);
    element.style.setProperty('--y', `${clientY - box.top}px`);
    element.dataset.looking = '';
  };
  const leave = () => peek.current?.removeAttribute('data-looking');

  return (
    <div ref={root} className="razor">
      <p className="sr-only">
        {words.long}: {long}
      </p>
      <p ref={address} className="razor-long" aria-hidden="true">
        {[...long].map((letter, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the letters of one address never move
            key={i}
            style={
              { '--fall': `${8 + ((i * 13) % 22)}px`, '--turn': `${i % 2 ? 22 : -27}deg` } as CSSProperties
            }
          >
            {letter}
          </span>
        ))}
      </p>
      <label className="razor-strop">
        <span>{words.blade}</span>
        <input
          ref={slider}
          type="range"
          min={0}
          max={STEPS}
          defaultValue={0}
          onChange={(event) => {
            held.current = true;
            slice(Number(event.target.value) / STEPS);
          }}
        />
      </label>
      <div className="razor-left">
        <div
          ref={peek}
          className="razor-peek"
          data-open={open || undefined}
          onPointerMove={look}
          onPointerDown={look}
          onPointerLeave={leave}
        >
          <p className="razor-short">
            {fill('{domain}/', { domain })}
            <b>{code}</b>
          </p>
          <p className="razor-behind" aria-hidden={!open}>
            {long}
          </p>
          <span className="razor-lens" aria-hidden="true" />
        </div>
        <button
          type="button"
          className="word press razor-reveal"
          aria-pressed={open}
          onClick={() => {
            leave();
            setOpen(!open);
          }}
        >
          {open ? words.hide : words.reveal}
        </button>
      </div>
    </div>
  );
}
