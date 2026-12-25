import { useState } from 'react';
import type { PracticeText } from '../model/practice-text';

/** The stages of an image, of which only the last one is shipped. */
export function Ship({ text }: Readonly<{ text: PracticeText['ship'] }>) {
  const [shipped, setShipped] = useState(false);
  return (
    <div className="ship">
      <ul className="ship-stages" data-shipped={shipped || undefined}>
        {text.stages.map(({ name, does }) => (
          <li key={name}>
            <strong translate="no">{name}</strong>
            <span>{does}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="word press needs-script"
        aria-pressed={shipped}
        onClick={() => setShipped(!shipped)}
      >
        {text.show}
      </button>
      <p className="ship-numbers">{text.numbers}</p>
    </div>
  );
}
