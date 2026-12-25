import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';
import { useReducedMotion } from '../lib/motion';
import { drawnAcross, usePen } from '../lib/pen';
import { sketchOf } from '../lib/sketch';
import './drafted.css';

type DraftedProps = {
  className?: string;
  /** Image of the drawing. Without one, the drawing is made from what is on the page. */
  drawing?: string;
  /** A drawing made of elements, placed over the content. It can arrive later: until then the paper is blank. */
  cover?: ReactNode;
  children: ReactNode;
};

/**
 * Shows its content first as a drawing, which the red pen turns into the real thing as it comes into view.
 * The content is always there and always works. The drawing is only a cover, made in the browser.
 */
export function Drafted({ className = '', drawing, cover: given, children }: Readonly<DraftedProps>) {
  const root = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const pen = useRef<HTMLSpanElement>(null);
  const custom = given !== undefined;
  usePen(root, drawnAcross, () => ({
    paint(amount) {
      if (cover.current) cover.current.style.clipPath = `inset(0 0 0 ${amount * 100}%)`;
      if (!pen.current) return;
      pen.current.style.transform = `translateX(${amount * 100}%)`;
      pen.current.style.opacity = amount > 0 && amount < 1 ? '1' : '0';
    },
    finish() {
      cover.current?.removeAttribute('style');
      pen.current?.removeAttribute('style');
    },
  }));

  useEffect(() => {
    const [element, target] = [root.current, cover.current];
    if (!element || !target || reducedMotion || drawing || custom) return;
    const draw = () => {
      target.replaceChildren();
      const { left, top } = element.getBoundingClientRect();
      // Diagrams are already line drawings, so they are copied without their text.
      const diagrams = [...element.querySelectorAll('svg')].map((diagram) => {
        const copy = diagram.cloneNode(true) as SVGSVGElement;
        const box = diagram.getBoundingClientRect();
        for (const label of copy.querySelectorAll('text')) label.remove();
        copy.style.cssText = `position:absolute;left:${box.left - left}px;top:${box.top - top}px;width:${box.width}px;height:${box.height}px`;
        return copy;
      });
      const lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const { text, boxes } = sketchOf(element);
      for (const [name, d] of Object.entries({ text, boxes })) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', `drafted-${name}`);
        path.setAttribute('d', d);
        lines.append(path);
      }
      target.append(...diagrams, lines);
    };
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    return () => {
      resize.disconnect();
      target.replaceChildren();
    };
  }, [reducedMotion, drawing, custom]);

  return (
    <div ref={root} className={`drafted ${className}`}>
      {children}
      <div ref={cover} className="drafted-cover" aria-hidden="true">
        {drawing && !reducedMotion && (
          <span className="drafted-image" style={{ '--drawing': `url("${drawing}")` } as CSSProperties} />
        )}
        {!reducedMotion && given}
      </div>
      <span ref={pen} className="drafted-pen" aria-hidden="true" />
    </div>
  );
}
