import { useState } from 'react';
import type { PracticeText } from '../model/practice-text';
import { Choices } from './choices';

/** A risky idea as one sentence, with its test and what decides it. */
export function Bet({ text }: { text: PracticeText['bet'] }) {
  const [chosen, setChosen] = useState(text.items[0]?.name ?? '');
  return (
    <div className="bet">
      <Choices
        legend={text.choose}
        options={text.items.map(({ name }) => ({ value: name, name }))}
        value={chosen}
        onChange={setChosen}
      />
      <div aria-live="polite">
        {text.items.map((item) => (
          <p key={item.name} className="bet-sentence" data-off={item.name !== chosen || undefined}>
            {text.hypothesis} <em>{item.hypothesis}</em>. {text.test} <em>{item.test}</em>. {text.decides}{' '}
            <em>{item.decides}</em>.
          </p>
        ))}
      </div>
      <p className="text-muted">{text.note}</p>
    </div>
  );
}
