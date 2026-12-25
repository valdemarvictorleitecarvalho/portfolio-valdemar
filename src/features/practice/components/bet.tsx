import { useState } from 'react';
import type { PracticeText } from '../model/practice-text';
import { Choices } from './choices';

/** A risky idea as one sentence, with its test and what decides it. */
export function Bet({ text }: Readonly<{ text: PracticeText['bet'] }>) {
  // The place in the list, and not the name, which changes with the language.
  const [chosen, setChosen] = useState(0);
  return (
    <div className="bet">
      <Choices
        legend={text.choose}
        options={text.items.map(({ name }, i) => ({ value: `${i}`, name }))}
        value={`${chosen}`}
        onChange={(value) => setChosen(Number(value))}
      />
      <div aria-live="polite">
        {text.items.map((item, i) => (
          <p key={item.name} className="bet-sentence" data-off={i !== chosen || undefined}>
            {text.hypothesis} <em>{item.hypothesis}</em>. {text.test} <em>{item.test}</em>. {text.decides}{' '}
            <em>{item.decides}</em>.
          </p>
        ))}
      </div>
      <p className="text-muted">{text.note}</p>
    </div>
  );
}
