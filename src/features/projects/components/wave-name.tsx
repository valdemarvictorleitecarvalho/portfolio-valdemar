import { useRef } from 'react';
import { usePen } from '@/shared/lib/pen';
import { offsetOf, settled } from '../model/glucose';
import './curve.css';

/** How far from the line, in parts of the size of the letter, a reading is out of the goal. */
const OUT = 0.12;

/**
 * The name of a part, whose letters arrive at the height of readings and settle as the page scrolls. Without the pen
 * the name is straight on its line.
 */
export function WaveName({ id, children }: Readonly<{ id: string; children: string }>) {
  const name = useRef<HTMLHeadingElement>(null);
  usePen(name, settled, (element) => {
    const letters = [...element.querySelectorAll<HTMLElement>('.wave-letter')];
    const line = element.querySelector('path');
    const straight = () => {
      for (const letter of letters) {
        letter.style.removeProperty('transform');
        letter.removeAttribute('data-out');
      }
      line?.setAttribute('d', 'M0 0H1000');
    };
    return {
      paint(amount) {
        if (amount === 1) return straight();
        const width = element.clientWidth || 1;
        const points = letters.map((letter, i) => {
          const offset = offsetOf(i, amount);
          letter.style.transform = `translateY(${offset}em)`;
          letter.toggleAttribute('data-out', Math.abs(offset) > OUT);
          const middle = ((letter.offsetLeft + letter.offsetWidth / 2) / width) * 1000;
          return `${middle.toFixed(1)} ${(offset * 100).toFixed(1)}`;
        });
        line?.setAttribute('d', `M0 0L${points.join('L')}L1000 0`);
      },
      finish: straight,
    };
  });
  return (
    <h2 ref={name} id={id} className="wave-name" aria-label={children}>
      {[...children].map((letter, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the letters of a name never move among themselves
        <span key={i} className="wave-letter" aria-hidden="true">
          {letter === ' ' ? '\u00a0' : letter}
        </span>
      ))}
      {/* As tall as one letter and centred on the line, so a unit of its height is a hundredth of the size. */}
      <svg viewBox="0 -50 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H1000" />
      </svg>
    </h2>
  );
}
