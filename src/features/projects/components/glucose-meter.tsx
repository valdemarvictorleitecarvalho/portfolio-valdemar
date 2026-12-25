import { useState } from 'react';
import { fill } from '@/features/i18n';
import { status } from '../model/glucose';
import type { Curve } from '../model/page';
import './toys.css';
import './curve.css';

const LOWEST = 40;
const HIGHEST = 300;

const at = (value: number) => `${((value - LOWEST) / (HIGHEST - LOWEST)) * 100}%`;

/** A reading against the goals of a person, with the rule of the home of the app. */
export function GlucoseMeter({ curve }: Readonly<{ curve: Curve }>) {
  const { meter } = curve.words;
  const [reading, setReading] = useState(112);
  const [min, setMin] = useState(curve.goals[0]);
  const [max, setMax] = useState(curve.goals[1]);
  const where = status(reading, [min, max]);
  const out = where === 'inside' ? undefined : true;
  const ranges = [
    { label: meter.reading, value: reading, set: setReading, from: LOWEST, to: HIGHEST },
    { label: fill(meter.min, { value: `${min}` }), value: min, set: setMin, from: 60, to: 100 },
    { label: fill(meter.max, { value: `${max}` }), value: max, set: setMax, from: 120, to: 250 },
  ];

  return (
    <div className="meter">
      <p className="meter-about">{meter.about}</p>
      <div className="meter-read">
        <p className="meter-value">
          {reading} <small>mg/dL</small>
        </p>
        <p className="meter-status" role="status" data-out={out}>
          {meter[where]}
        </p>
      </div>
      <div className="meter-controls">
        {ranges.map(({ label, value, set, from, to }, i) => (
          // The label carries its value, so the position is what stays.
          // biome-ignore lint/suspicious/noArrayIndexKey: three controls that never change places
          <label key={i} className="toy-slide">
            {label}
            <input
              className="toy-range"
              type="range"
              min={from}
              max={to}
              value={value}
              onChange={(event) => set(Number(event.target.value))}
            />
          </label>
        ))}
      </div>
      <div className="meter-band" aria-hidden="true">
        <i style={{ bottom: at(min) }} />
        <i style={{ bottom: at(max) }} />
        <b style={{ bottom: at(reading) }} data-out={out} />
      </div>
    </div>
  );
}
