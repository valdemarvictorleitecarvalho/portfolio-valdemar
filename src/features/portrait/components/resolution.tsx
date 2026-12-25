import { useMemo } from 'react';
import { desktop } from '../data/portrait.generated';
import { coarsen } from '../model/coarsen';
import { Characters } from './characters';

/** How many characters per line the face can have. */
export const RESOLUTION = { min: 12, max: desktop.columns };

type ResolutionProps = {
  /** What the drawing is, for whoever cannot see it. */
  alt: string;
  columns: number;
  className?: string;
};

/** The face with as many characters as the visitor wants, from a few dozen to all of them. */
export function Resolution({ alt, columns, className }: Readonly<ResolutionProps>) {
  const picture = useMemo(() => coarsen(desktop, columns), [columns]);
  return <Characters picture={picture} alt={alt} {...(className && { className })} />;
}
