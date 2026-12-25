import { useState } from 'react';
import { ARCHITECTURES, type ArchitectureId } from '../model/architecture';
import type { PracticeText } from '../model/practice-text';
import { Choices } from './choices';
import { Diagram } from './diagram';

const IDS = Object.keys(ARCHITECTURES) as ArchitectureId[];

/** The same six pieces, organised by each architecture that I have used. */
export function Architecture({ text }: Readonly<{ text: PracticeText['architecture'] }>) {
  const [chosen, setChosen] = useState<ArchitectureId>('mvc');
  const { places, links } = ARCHITECTURES[chosen];
  const hexagonal = chosen === 'hexagonal';
  return (
    <div className="shape">
      <Choices
        legend={text.choose}
        options={IDS.map((id) => ({ value: id, name: text.styles[id].name }))}
        value={chosen}
        onChange={setChosen}
      />
      <Diagram
        pieces={text.styles[chosen].pieces}
        places={places}
        wires={links.flatMap(([a, b]) => {
          const [from, to] = [places[a], places[b]];
          return from && to ? [{ from, to }] : [];
        })}
        marked={hexagonal ? 2 : 0}
      >
        {hexagonal && <path className="diagram-hexagon" d="M50 2 76 26V74L50 98 24 74V26Z" />}
      </Diagram>
      <div aria-live="polite">
        {IDS.map((id) => (
          <p key={id} className="font-strong" data-off={id !== chosen || undefined}>
            <span className="static-only">{text.styles[id].name}: </span>
            {text.styles[id].where}
          </p>
        ))}
      </div>
    </div>
  );
}
