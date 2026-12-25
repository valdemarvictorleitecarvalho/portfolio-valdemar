import { useState } from 'react';
import { untangled } from '../model/architecture';
import type { PracticeText } from '../model/practice-text';
import { Diagram } from './diagram';

/** The drawing that convinced the team: the visitor drags the page that did everything into its parts. */
export function Refactor({ text }: Readonly<{ text: PracticeText['refactor'] }>) {
  // It starts tangled, which is what there was before the drawing.
  const [moment, setMoment] = useState(0);
  const { places, links } = untangled(moment);
  return (
    <div className="redraw">
      <Diagram
        pieces={text.pieces}
        places={places}
        wires={links.flatMap(({ ends: [a, b], weight, bend }) => {
          const [from, to] = [places[a], places[b]];
          return from && to ? [{ from, to, weight, bend }] : [];
        })}
        marked={1}
      />
      <input
        type="range"
        className="slider needs-script"
        min={0}
        max={100}
        value={Math.round(moment * 100)}
        aria-label={text.slider}
        aria-valuetext={moment < 0.5 ? text.before : text.after}
        onChange={(event) => setMoment(Number(event.target.value) / 100)}
      />
      <div className="redraw-ends">
        <span>{text.before}</span>
        <span>{text.after}</span>
      </div>
      <p className="text-muted">{text.note}</p>
    </div>
  );
}
