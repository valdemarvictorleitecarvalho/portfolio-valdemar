import { useState } from 'react';
import { fill } from '@/features/i18n';
import { cook, source } from '../model/glucose';
import type { Curve } from '../model/page';
import './toys.css';
import './curve.css';

/** How long after the last reading the visitor can open the app. */
const LATEST = 12;

/** The ratio that the person types, for the day or for each meal. Nothing here fills it in. */
function RatioToy({ curve }: Readonly<{ curve: Curve }>) {
  const { toys } = curve.words;
  const [byMeal, setByMeal] = useState(false);
  return (
    <div className="decision-toy">
      <div>
        <p className="toy-tabs">
          <button type="button" className="toy-tab" aria-pressed={!byMeal} onClick={() => setByMeal(false)}>
            {toys.one}
          </button>
          <button type="button" className="toy-tab" aria-pressed={byMeal} onClick={() => setByMeal(true)}>
            {toys.byMeal}
          </button>
        </p>
      </div>
      <div>
        <p className="toy-caption">{toys.covers}</p>
        {(byMeal ? toys.mealNames : [toys.allDay]).map((name) => (
          <label key={name} className="ratio">
            <span>{name}</span>
            <input inputMode="numeric" maxLength={3} autoComplete="off" />
            <small>{toys.grams}</small>
          </label>
        ))}
      </div>
    </div>
  );
}

/** Which of the three readings the home shows. */
function SourceToy({ curve }: Readonly<{ curve: Curve }>) {
  const { toys } = curve.words;
  const [minutes, setMinutes] = useState(3);
  const [off, setOff] = useState(false);
  const answer = source(minutes, curve.kept, off);
  return (
    <div className="decision-toy">
      <div>
        <label className="toy-slide">
          {fill(toys.later, { minutes: `${minutes}` })}
          <input
            className="toy-range"
            type="range"
            min={0}
            max={LATEST}
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
          />
        </label>
        <p className="toy-actions">
          <button type="button" className="word press" onClick={() => setOff(!off)}>
            {off ? toys.on : toys.off}
          </button>
        </p>
      </div>
      <ol className="sources" aria-live="polite">
        {(['saved', 'sensor', 'written'] as const).map((name) => (
          <li
            key={name}
            aria-current={name === answer || undefined}
            data-failed={(name === 'sensor' && answer === 'written') || undefined}
          >
            <span>{toys[name]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The pantry, every recipe of the database and the ones that reach the phone. */
function PantryToy({ curve }: Readonly<{ curve: Curve }>) {
  const { toys } = curve.words;
  const [have, setHave] = useState<ReadonlySet<string>>(new Set(curve.have));
  const { bank, phone } = cook(curve.recipes, have);
  const toggle = (id: string) => {
    const next = new Set(have);
    if (!next.delete(id)) next.add(id);
    setHave(next);
  };
  const recipe = ({ id, has, of, goes }: (typeof bank)[number]) => (
    <li key={id} data-stays={goes ? undefined : true}>
      {toys.recipes[id]}
      <small>{fill(toys.count, { has: `${has}`, of: `${of}` })}</small>
    </li>
  );
  return (
    <div className="decision-toy">
      <div className="kitchen-hand">
        <p className="toy-caption">{toys.pantry}</p>
        <p className="pantry">
          {curve.pantry.map((id) => (
            <button
              key={id}
              type="button"
              className="toy-tab"
              aria-pressed={have.has(id)}
              onClick={() => toggle(id)}
            >
              {toys.ingredients[id]}
            </button>
          ))}
        </p>
      </div>
      <div>
        <div className="kitchen">
          <div>
            <p className="toy-caption">{toys.bank}</p>
            <ul>{bank.map(recipe)}</ul>
          </div>
          <div>
            <p className="toy-caption">{toys.phone}</p>
            <ul className="kitchen-phone" aria-live="polite">
              {phone.length ? phone.map(recipe) : <li>{toys.nothing}</li>}
            </ul>
          </div>
        </div>
        <p className="toy-note">{toys.note}</p>
      </div>
    </div>
  );
}

const TOYS = [RatioToy, SourceToy, PantryToy];

/** The one thing to move below a decision, by the position of the decision. */
export function CurveToy({ curve, at }: { curve: Curve; at: number }) {
  const Toy = TOYS[at];
  return Toy ? <Toy curve={curve} /> : null;
}
