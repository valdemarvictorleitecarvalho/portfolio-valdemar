import { useState } from 'react';
import { fill } from '@/features/i18n';
import type { PracticeText } from '../model/practice-text';
import { SLICES, slices, type TrackId } from '../model/tracks';

const IDS = Object.keys(SLICES) as TrackId[];
const SQUARES = slices();

/** Every slice of the plans as a square, filled by who wrote it. A word shows its own. */
export function Tracks({ text }: Readonly<{ text: PracticeText['tracks'] }>) {
  const [chosen, setChosen] = useState<TrackId | null>(null);
  return (
    <div className="tracks">
      <fieldset className="choices tracks-choices">
        <legend className="sr-only">{text.choose}</legend>
        {IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="choice tracks-choice"
            data-track={id}
            aria-pressed={chosen === id}
            onClick={() => setChosen(chosen === id ? null : id)}
          >
            {fill(text.names[id], { count: `${SLICES[id]}` })}
          </button>
        ))}
      </fieldset>
      <p className="tracks-squares" aria-hidden="true">
        {SQUARES.map((track, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a square is its position
          <b key={i} data-track={track} data-hot={track === chosen || undefined} />
        ))}
      </p>
      <p className="tracks-chain">{text.chain}</p>
      <p>{text.proof}</p>
    </div>
  );
}
