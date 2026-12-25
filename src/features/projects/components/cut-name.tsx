import { type CSSProperties, useRef } from 'react';
import { usePen } from '@/shared/lib/pen';
import { gone, slugAt, slugDrawn } from '../model/cut';
import './cut.css';

type CutNameProps = { id: string; excess: string; children: string };

/**
 * The name of a part, at the end of a long address. The blade goes over the address, which falls, and the name comes to
 * the margin. Without the pen there is only the name.
 */
export function CutName({ id, excess, children }: Readonly<CutNameProps>) {
  const root = useRef<HTMLDivElement>(null);
  const address = useRef<HTMLSpanElement>(null);
  const blade = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  usePen(root, slugDrawn, (element) => {
    const letters = [...(address.current?.children ?? [])] as HTMLElement[];
    return {
      paint(amount) {
        if (!address.current || !blade.current || !name.current) return;
        const { cut, held } = slugAt(amount);
        const length = address.current.offsetWidth;
        const shift = Math.max(0, Math.min(length, element.clientWidth - name.current.offsetWidth)) * held;
        element.style.setProperty('--shift', `${shift}px`);
        letters.forEach((letter, i) => {
          const fallen = gone(cut, i, letters.length);
          letter.style.transform = `translateY(${fallen ** 2 * (40 + ((i * 37) % 50))}px) rotate(${fallen * (i % 2 ? 28 : -34)}deg)`;
          letter.style.opacity = `${1 - fallen}`;
        });
        blade.current.style.translate = `${Math.max(0, cut * length - (length - shift))}px`;
        blade.current.style.opacity = cut > 0 && cut < 1 ? '1' : '0';
      },
      finish() {
        element.style.removeProperty('--shift');
        blade.current?.removeAttribute('style');
        for (const letter of letters) letter.removeAttribute('style');
      },
    };
  });
  return (
    <div ref={root} className="cut-name">
      <span ref={address} className="cut-excess" aria-hidden="true">
        {[...excess].map((letter, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the letters of one address never move
          <span key={i}>{letter}</span>
        ))}
      </span>
      <h2 ref={name} id={id} style={{ '--letters': children.length } as CSSProperties}>
        {children}
      </h2>
      <span ref={blade} className="cut-blade" aria-hidden="true" />
    </div>
  );
}
