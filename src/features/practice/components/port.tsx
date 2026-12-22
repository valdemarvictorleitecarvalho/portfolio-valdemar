import { useLayoutEffect, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import type { PracticeText } from '../model/practice-text';

/** Tools that VSentinel plugs into this port, confirmed in its adapters. */
const TOOLS = ['CodeRabbit', 'Copilot', 'Qodo', 'Gemini', 'Greptile', 'Cursor Bugbot'];

/**
 * Hexagonal architecture as something to play with. The visitor plugs one reviewer after another into the port,
 * and the rule in the middle never moves.
 */
export function Port({ text }: { text: PracticeText['port'] }) {
  const board = useRef<HTMLFieldSetElement>(null);
  const socket = useRef<HTMLSpanElement>(null);
  const [plugged, setPlugged] = useState(text.fake);
  const reviewers = [text.fake, ...TOOLS];

  // The plug travels from its place in the list to the port, wherever the layout puts them.
  useLayoutEffect(() => {
    const [element, port] = [board.current, socket.current];
    if (!element || !port) return;
    const place = () => {
      const target = port.getBoundingClientRect();
      for (const slot of element.querySelectorAll<HTMLElement>('.port-slot')) {
        const box = slot.getBoundingClientRect();
        const plug = slot.firstElementChild as HTMLElement;
        const chosen = slot.dataset.plugged !== undefined;
        plug.style.transform = chosen
          ? `translate(${target.left - box.left}px, ${target.top - box.top + (target.height - box.height) / 2}px)`
          : '';
      }
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(element);
    return () => resize.disconnect();
  });

  return (
    <>
      <fieldset ref={board} className="port">
        <legend className="sr-only">{text.choose}</legend>
        <div className="port-rule">
          <svg viewBox="-110 -110 220 220" aria-hidden="true">
            <path className="port-edge" d="M0 -104 90 -52V52L0 104-90 52V-52Z" />
            <path className="port-core" d="M0 -64 55 -32V32L0 64-55 32V-32Z" />
          </svg>
          <p>
            <span className="font-code text-code" translate="no">
              startReview
            </span>
            <span className="text-muted text-small">{text.rule}</span>
          </p>
          <span ref={socket} className="port-socket" />
        </div>
        <ul className="port-rack">
          {reviewers.map((name) => (
            <li key={name} className="port-slot" data-plugged={name === plugged || undefined}>
              <label className="port-plug" data-box="">
                <input
                  type="radio"
                  name="reviewer"
                  className="sr-only"
                  checked={name === plugged}
                  onChange={() => setPlugged(name)}
                />
                {name}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <p role="status" className="piece-foot">
        {fill(text.plugged, { tool: plugged })}
      </p>
    </>
  );
}
