import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/shared/lib/motion';
import type { Vault } from '../model/page';
import { seat } from '../model/vault';
import './toys.css';
import './vault.css';

const DOT = 3;
const GATHER = 700;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Draws each person as a dot, on the way from the loose grid, at 0, to the place in a group, at 1. */
function draw(canvas: HTMLCanvasElement, people: number, groups: number, amount: number) {
  const { width, height } = canvas.getBoundingClientRect();
  const context = canvas.getContext('2d');
  if (!context || !width || !height) return;
  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  context.scale(devicePixelRatio, devicePixelRatio);
  context.fillStyle = getComputedStyle(canvas).color;
  const columns = Math.ceil(Math.sqrt((people * width) / height));
  const lines = Math.ceil(people / columns);
  const across = Math.ceil(Math.sqrt((groups * width) / height));
  const down = Math.ceil(groups / across);
  const ring = (Math.min(width / across, height / down) / 5) * 1.25;
  for (let person = 0; person < people; person++) {
    const x = ((person % columns) + 0.5) * (width / columns);
    const y = (Math.floor(person / columns) + 0.5) * (height / lines);
    const { group, place } = seat(person, people, groups);
    const angle = (place / 5) * Math.PI * 2;
    const toX = ((group % across) + 0.5) * (width / across) + Math.cos(angle) * ring;
    const toY = (Math.floor(group / across) + 0.5) * (height / down) + Math.sin(angle) * ring;
    context.fillRect(x + (toX - x) * amount - DOT / 2, y + (toY - y) * amount - DOT / 2, DOT, DOT);
  }
}

/** One dot for each person who uses the portal, which can gather into the groups that give them access. */
export function Crowd({ vault }: Readonly<{ vault: Vault }>) {
  const { people, groups, words } = vault;
  const [gathered, setGathered] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const amount = useRef(0);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const [from, to, start] = [amount.current, gathered ? 1 : 0, performance.now()];
    const paint = () => draw(element, people, groups, amount.current);
    let frame = requestAnimationFrame(function move(now) {
      const t = prefersReducedMotion() ? 1 : Math.min(Math.max(now - start, 0) / GATHER, 1);
      amount.current = from + (to - from) * ease(t);
      paint();
      if (t < 1) frame = requestAnimationFrame(move);
    });
    const resize = new ResizeObserver(paint);
    resize.observe(element);
    // The ink of the dots is the one of the theme.
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
    };
  }, [gathered, people, groups]);

  return (
    <div className="crowd">
      <p className="toy-tabs">
        <button type="button" className="toy-tab" aria-pressed={!gathered} onClick={() => setGathered(false)}>
          {words.crowd.people}
        </button>
        <button type="button" className="toy-tab" aria-pressed={gathered} onClick={() => setGathered(true)}>
          {words.crowd.groups}
        </button>
      </p>
      <canvas ref={canvas} role="img" aria-label={words.crowd.label} />
      <p className="toy-note">{words.crowd.note}</p>
    </div>
  );
}
