import { useEffect, useRef } from 'react';
import { currentTheme, subscribeToTheme } from '@/features/theme';
import { loadFonts } from '@/shared/lib/fonts';
import { watchPixelRatio } from '@/shared/lib/pixel-ratio';
import { buildAtlas, contextOf, FONT, stamp } from '../model/atlas';
import { glyphLevel } from '../model/glyph';
import type { Cell } from '../model/grid';

const MAX_PIXEL_RATIO = 2;

/** A picture made of characters, already decoded. */
export type Picture = { columns: number; rows: number; cells: readonly Cell[] };

type CharactersProps = {
  picture: Picture;
  className?: string;
  /** What it shows. Without it screen readers find nothing here, because something else says it. */
  alt?: string;
};

/** Writes a picture in characters, in the size of its box and in the ink of the theme. */
export function Characters({ picture, className, alt }: Readonly<CharactersProps>) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let waiting = 0;
    const draw = () => {
      const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
      const [width, height] = [element.clientWidth, element.clientHeight].map((side) =>
        Math.round(side * ratio),
      );
      if (!width || !height) return;
      element.width = width;
      element.height = height;
      const ink = getComputedStyle(element).getPropertyValue('--ink').trim();
      const atlas = buildAtlas(width, picture, ink, height);
      const context = contextOf(element);
      for (const { x, y, tone } of picture.cells) {
        const level = glyphLevel(tone, currentTheme(), atlas.image.width / atlas.glyphWidth);
        stamp(context, atlas, level, x * atlas.width, y * atlas.height);
      }
    };
    // One task for each picture, so a page with many of them still answers in between.
    const ask = () => {
      clearTimeout(waiting);
      waiting = window.setTimeout(draw);
    };
    const resize = new ResizeObserver(ask);
    let gone = false;
    // A canvas would silently draw with another font if this one were not ready.
    loadFonts(`400 16px "${FONT}"`).then(() => {
      if (!gone) resize.observe(element);
    });
    const stop = subscribeToTheme(ask);
    const unwatch = watchPixelRatio(ask);
    return () => {
      gone = true;
      unwatch();
      clearTimeout(waiting);
      resize.disconnect();
      stop();
    };
  }, [picture]);

  return <canvas ref={canvas} className={className} {...(alt && { role: 'img', 'aria-label': alt })} />;
}
