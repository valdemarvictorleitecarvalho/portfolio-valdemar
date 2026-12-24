import { useEffect, useRef, useState } from 'react';

/** Cells across the figure. Two letters in each hundred are left in red, as the part that no test covers. */
const COLUMNS = 112;
const NARROWEST_CELL = 6;
const RATIO = 0.34;
const MISSING = 2;

/** The letters of `word` laid over the shape of `figure`, as two pictures: the covered ones and the missed ones. */
async function lettered(figure: string, word: string, width: number) {
  await Promise.all([
    document.fonts.load('700 100px "Archivo Name"'),
    document.fonts.load('600 10px "Martian Mono"'),
  ]);
  const height = Math.round(width * RATIO);
  const sheet = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;
    const context = canvas.getContext('2d');
    context?.scale(devicePixelRatio, devicePixelRatio);
    return { canvas, context };
  };
  const shape = document.createElement('canvas');
  shape.width = width;
  shape.height = height;
  const mask = shape.getContext('2d', { willReadFrequently: true });
  const covered = sheet();
  const missed = sheet();
  if (!mask || !covered.context || !missed.context) return undefined;
  mask.font = `700 ${height * 1.3}px "Archivo Name"`;
  mask.fillText(figure, 0, height * 0.97, width);
  const pixels = mask.getImageData(0, 0, width, height).data;
  const cell = width / Math.min(COLUMNS, Math.floor(width / NARROWEST_CELL));
  for (const context of [covered.context, missed.context])
    context.font = `600 ${cell * 1.25}px "Martian Mono"`;
  let placed = 0;
  for (let top = 0; top < height - cell; top += cell * 1.3) {
    for (let left = 0; left < width - cell; left += cell) {
      const at = (Math.floor(top + cell / 2) * width + Math.floor(left + cell / 2)) * 4 + 3;
      if ((pixels[at] ?? 0) < 128) continue;
      const miss = (placed * 37) % 100 < MISSING;
      (miss ? missed : covered).context?.fillText(word[placed % word.length] ?? '', left, top + cell);
      placed += 1;
    }
  }
  return [covered.canvas.toDataURL(), missed.canvas.toDataURL()] as const;
}

/**
 * A number written large with a word, as the years of experience are written with what filled them. The pictures are
 * only masks, so their colour follows the theme. Without scripts the number is plain large text.
 */
export function LetteredFigure({ figure, word }: { figure: string; word: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [pictures, setPictures] = useState<readonly [string, string]>();

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let width = 0;
    const resize = new ResizeObserver(() => {
      const next = element.clientWidth;
      if (!next || next === width) return;
      width = next;
      void lettered(figure, word, width).then((drawn) => drawn && setPictures(drawn));
    });
    resize.observe(element);
    return () => resize.disconnect();
  }, [figure, word]);

  return (
    <div ref={root} className="lettered" role="img" aria-label={figure} data-drawn={pictures && ''}>
      {pictures ? (
        pictures.map((picture, i) => (
          <span
            key={picture}
            className={i ? 'lettered-missed' : 'lettered-covered'}
            style={{ maskImage: `url("${picture}")` }}
          />
        ))
      ) : (
        <span className="lettered-plain">{figure}</span>
      )}
    </div>
  );
}
