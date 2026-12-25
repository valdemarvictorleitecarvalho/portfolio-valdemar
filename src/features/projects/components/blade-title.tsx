import { useRef } from 'react';
import { usePen } from '@/shared/lib/pen';
import { bladeDrawn } from '../model/cut';
import './cut.css';

/** A title that the blade goes through: it leaves the first line in two halves. */
export function BladeTitle({ children }: Readonly<{ children: string }>) {
  const title = useRef<HTMLHeadingElement>(null);
  usePen(title, bladeDrawn, (element) => ({
    paint: (amount) => element.style.setProperty('--cut', `${amount}`),
    finish: () => element.style.removeProperty('--cut'),
  }));
  return (
    <h3 ref={title} className="blade-title font-heading font-strong text-heading" data-text={children}>
      <span className="blade-top">{children}</span>
      <i aria-hidden="true" />
    </h3>
  );
}
