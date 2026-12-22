import { useEffect, useRef, useState } from 'react';
import { currentTheme, subscribeToTheme } from '@/features/theme';
import { desktop } from '../data/portrait.generated';
import { buildAtlas, contextOf, FONT, stamp } from '../model/atlas';
import { coarsen } from '../model/coarsen';
import { glyphLevel } from '../model/glyph';

const RANGE = { min: 12, max: desktop.columns };
const START = 28;
const MAX_PIXEL_RATIO = 2;

type ResolutionProps = {
  /** What the drawing is, for whoever cannot see it. */
  alt: string;
  label: string;
  /** Says how many characters there are now. */
  valueText: (columns: number) => string;
};

/** The face with as many characters as the visitor wants, from a few dozen to all of them. */
export function Resolution({ alt, label, valueText }: ResolutionProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [columns, setColumns] = useState(START);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let gone = false;
    const draw = () => {
      const size = Math.round(element.clientWidth * Math.min(devicePixelRatio, MAX_PIXEL_RATIO));
      if (gone || !size) return;
      element.width = size;
      element.height = size;
      const face = coarsen(desktop, columns);
      const ink = getComputedStyle(element).getPropertyValue('--ink').trim();
      const atlas = buildAtlas(size, { ...face, cells: '' }, ink);
      const context = contextOf(element);
      for (const { x, y, tone } of face.cells) {
        const level = glyphLevel(tone, currentTheme(), atlas.image.width / atlas.glyphWidth);
        stamp(context, atlas, level, x * atlas.width, y * atlas.height);
      }
    };
    // A canvas would silently draw with another font if this one were not ready.
    document.fonts.load(`400 16px "${FONT}"`).then(draw);
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    const stop = subscribeToTheme(draw);
    return () => {
      gone = true;
      resize.disconnect();
      stop();
    };
  }, [columns]);

  return (
    <div>
      <canvas ref={canvas} role="img" aria-label={alt} className="aspect-square w-full" />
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
