import { useLayoutEffect, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import { useDrag } from '../hooks/use-drag';
import type { PracticeText } from '../model/practice-text';

/** Tools that VSentinel plugs into this port, confirmed in its adapters. */
const TOOLS = ['CodeRabbit', 'Copilot', 'Qodo', 'Gemini', 'Greptile', 'Cursor Bugbot'];

/** How close to the port a tool has to be dropped, in pixels from its middle. */
const REACH = 160;

/**
 * Hexagonal architecture as something to play with. The visitor drags or presses one reviewer after another into the
 * port, and the rule in the middle never moves.
 */
export function Port({ text }: { text: PracticeText['port'] }) {
  const board = useRef<HTMLFieldSetElement>(null);
  const socket = useRef<HTMLSpanElement>(null);
  const [plugged, setPlugged] = useState(text.fake);
  const reviewers = [text.fake, ...TOOLS];

  // The tool travels from its place in the list to the port, wherever the layout puts them.
  function place() {
    const [element, port] = [board.current, socket.current];
    if (!element || !port) return;
    const target = port.getBoundingClientRect();
    const middle = getComputedStyle(port).textAlign === 'center';
    for (const slot of element.querySelectorAll<HTMLElement>('.port-slot')) {
      const tool = slot.querySelector<HTMLElement>('.port-plug');
      if (!tool || tool.dataset.held !== undefined) continue;
      const box = slot.getBoundingClientRect();
      const x = target.left - box.left + (middle ? (target.width - box.width) / 2 : 0);
      const y = target.top - box.top + (target.height - box.height) / 2;
      tool.style.transform = slot.dataset.plugged === undefined ? '' : `translate(${x}px, ${y}px)`;
    }
  }

  const drag = useDrag((tool, x, y) => {
    const port = socket.current?.getBoundingClientRect();
    const near = port && Math.hypot(x - port.left - port.width / 2, y - port.top - port.height / 2) < REACH;
    const { name } = tool.dataset;
    if (near && name) setPlugged(name);
    // If nothing changed there is no new render, and the tool still has to go back.
    requestAnimationFrame(place);
  });

  useLayoutEffect(() => {
    place();
    if (!board.current) return;
    const resize = new ResizeObserver(place);
    resize.observe(board.current);
    return () => resize.disconnect();
  });

  return (
    <fieldset ref={board} className="port">
      <legend className="sr-only">{text.choose}</legend>
      <div className="port-rule">
        <svg viewBox="-90 -102 180 204" aria-hidden="true">
          <path d="M0 -100 86.6 -50V50L0 100-86.6 50V-50Z" />
          <path className="port-core" d="M0 -54 46.8 -27V27L0 54-46.8 27V-27Z" />
          <path className="port-core port-across" d="M46.8 0H90M80 -10H93V10H80Z" />
          <path className="port-core port-down" d="M0 54V102M-10 92H10V104H-10Z" />
        </svg>
        <p>
          <strong translate="no">startReview</strong>
          <span className="text-muted">{text.rule}</span>
        </p>
        <span ref={socket} className="port-socket" />
      </div>
      <ul className="port-rack">
        {reviewers.map((name) => (
          <li key={name} className="port-slot" data-plugged={name === plugged || undefined}>
            <label className="port-plug" data-name={name} {...drag}>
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
      <p role="status" className="port-said">
        {fill(text.plugged, { tool: plugged })}
      </p>
    </fieldset>
  );
}
