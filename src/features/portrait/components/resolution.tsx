import { useMemo, useState } from 'react';
import { desktop } from '../data/portrait.generated';
import { coarsen } from '../model/coarsen';
import { Characters } from './characters';

const RANGE = { min: 12, max: desktop.columns };
const START = 28;

type ResolutionProps = {
  /** What the drawing is, for whoever cannot see it. */
  alt: string;
  label: string;
  /** Says how many characters there are now. */
  valueText: (columns: number) => string;
};

/** The face with as many characters as the visitor wants, from a few dozen to all of them. */
export function Resolution({ alt, label, valueText }: ResolutionProps) {
  const [columns, setColumns] = useState(START);
  const picture = useMemo(() => coarsen(desktop, columns), [columns]);

  return (
    <div>
      <Characters picture={picture} alt={alt} className="aspect-square w-full" />
      <label className="mt-4 block">
        <span className="sr-only">{label}</span>
        <input
          type="range"
          className="slider"
          min={RANGE.min}
          max={RANGE.max}
          value={columns}
          aria-valuetext={valueText(columns)}
          onChange={(event) => setColumns(Number(event.target.value))}
        />
      </label>
      <p className="mt-2 text-muted" aria-hidden="true">
        {valueText(columns)}
      </p>
    </div>
  );
}
