import { useRef } from 'react';
import { drawnAcross, usePen } from '../lib/pen';
import './outline-name.css';

type OutlineNameProps = {
  as?: 'h2' | 'li';
  id?: string;
  className?: string;
  children: string;
};

/**
 * A name written as an outline that the red pen fills as it is read, like the names on the home. The letters are the
 * text of the element. The fill is only drawn over them, so without the pen the name is simply full.
 */
export function OutlineName({ as = 'h2', id, className = '', children }: Readonly<OutlineNameProps>) {
  const root = useRef<HTMLHeadingElement & HTMLLIElement>(null);
  const Tag = as;
  usePen(root, drawnAcross, (element) => ({
    paint(amount) {
      element.style.setProperty('--filled', `${amount}`);
      element.toggleAttribute('data-drawing', amount > 0 && amount < 1);
    },
    finish() {
      element.style.removeProperty('--filled');
      element.removeAttribute('data-drawing');
    },
  }));
  return (
    <Tag ref={root} id={id} className={`outline-name ${className}`} data-text={children}>
      {children}
    </Tag>
  );
}
