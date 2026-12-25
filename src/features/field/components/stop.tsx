import { useMemo, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import { Characters, decodeGrid, type PortraitGrid } from '@/features/portrait';
import { Drafted } from '@/shared/ui/drafted';
import type { PhotoName } from '../data/photos';
import type { FieldContent, Photo, Stop as StopContent } from '../index.server';
import { bringForward } from '../model/order';

/** Size of a photo on the page, so the browser picks the right file: large first, and then small. */
const SIZES = { large: '(min-width: 1024px) 480px, 100vw', small: '(min-width: 1024px) 90px, 33vw' };
const [WIDTH, HEIGHT] = [1200, 900];

type StopProps = {
  stop: StopContent;
  content: FieldContent;
  /** Every photo in characters. There is nothing before they arrive, or when nothing can move. */
  prints: Record<PhotoName, Record<'large' | 'small', PortraitGrid>> | null;
};

function Written({ grid }: Readonly<{ grid: PortraitGrid }>) {
  const picture = useMemo(() => ({ ...grid, cells: decodeGrid(grid) }), [grid]);
  return <Characters picture={picture} className="stop-print" />;
}

/** Waits for the large file, so the old photo stays until the new one can be shown at once. */
const load = ({ srcSet }: Photo) => {
  const image = new Image();
  image.sizes = SIZES.large;
  image.srcset = srcSet;
  // An image that fails is still chosen, since the caption and the description say what it is.
  return image.decode?.().catch(() => {});
};

/** A place on the line: what happened there, a large photo, and small ones that can take its place. */
export function Stop({ stop, content: { text, evidence }, prints }: Readonly<StopProps>) {
  /** Only the order is kept. The descriptions come with each language. */
  const [order, setOrder] = useState<readonly PhotoName[]>(() => stop.photos.map(({ name }) => name));
  const photos = order.flatMap((name) => stop.photos.filter((photo) => photo.name === name));
  /** How many times the visitor changed the photo. The pen only passes again after the first one. */
  const [turn, setTurn] = useState(0);
  const asked = useRef<PhotoName>(undefined);
  const [large, ...small] = photos;
  if (!large) return null;

  const choose = async (photo: Photo) => {
    asked.current = photo.name;
    await load(photo);
    if (asked.current !== photo.name) return;
    setOrder((list) => bringForward(list, photo.name));
    setTurn((count) => count + 1);
  };

  return (
    <article className="stop" data-stop={stop.id} aria-labelledby={`field-${stop.id}`}>
      <header className="stop-head">
        <h3 id={`field-${stop.id}`} className="font-heading font-strong text-heading">
          {stop.name} <span className="stop-far">{stop.far}</span>
        </h3>
        <p className="mt-3 max-w-prose">{stop.text}</p>
        {stop.confirmed && (
          <a className="link mt-2" href={evidence.list}>
            {text.list}
          </a>
        )}
      </header>

      <div className="stop-large">
        <Drafted cover={prints && <Written grid={prints[large.name].large} />}>
          <img
            key={large.name}
            className="stop-photo"
            src={large.src}
            srcSet={large.srcSet}
            sizes={SIZES.large}
            width={WIDTH}
            height={HEIGHT}
            alt={large.alt}
            loading="lazy"
            decoding={turn ? 'sync' : 'async'}
          />
          {turn > 0 && prints && (
            <div key={turn} className="rewrite" aria-hidden="true">
              <div className="rewrite-cover">
                <Written grid={prints[large.name].large} />
              </div>
              <span className="rewrite-pen" />
            </div>
          )}
        </Drafted>
        {large.me && (
          <span
            key={turn}
            className="stop-me"
            data-late={turn > 0 || undefined}
            style={{ left: `${large.me[0] * 100}%`, height: `calc(${large.me[1] * 100}% + var(--rise))` }}
            aria-hidden="true"
          >
            <span>{text.me}</span>
          </span>
        )}
      </div>
      <p className="stop-caption" aria-live="polite">
        {large.caption}
      </p>

      <div>
        <Drafted
          cover={
            prints && (
              <div className="stop-small">
                {small.map(({ name }) => (
                  <Written key={name} grid={prints[name].small} />
                ))}
              </div>
            )
          }
        >
          <ul className="stop-small">
            {small.map((photo, i) => (
              // The place keeps the focus, and only the photo in it changes.
              // biome-ignore lint/suspicious/noArrayIndexKey: the index is the place
              <li key={i}>
                <button
                  type="button"
                  className="press stop-choice"
                  aria-label={fill(text.choose, { photo: photo.alt })}
                  onClick={() => choose(photo)}
                >
                  <img
                    className="stop-photo"
                    src={photo.src}
                    srcSet={photo.srcSet}
                    sizes={SIZES.small}
                    width={WIDTH}
                    height={HEIGHT}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              </li>
            ))}
          </ul>
        </Drafted>
        {stop.confirmed && (
          <p className="stop-article">
            <span className="text-muted">{text.article}</span>
            <a className="link" href={evidence.article.address} lang="pt-BR">
              {evidence.article.title}
            </a>
          </p>
        )}
      </div>
    </article>
  );
}
