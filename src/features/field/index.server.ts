import { type Locale, locales } from '@/config/locales';
import { en } from './data/en';
import { es } from './data/es';
import { PHOTO_WIDTHS, type PhotoName, type PhotoSource, photos } from './data/photos';
import { evidence, homeName, places, type StopId, stops } from './data/places';
import { ptBr } from './data/pt-br';
import type { FieldText } from './model/field-text';
import { distance, homeAt } from './model/scale';

/** A photo as the page shows it. */
export type Photo = {
  name: PhotoName;
  /** For a browser that does not choose between sizes. */
  src: string;
  srcSet: string;
  alt: string;
  caption: string;
  me?: [x: number, y: number];
};

/** A place on the line, with what happened there. */
export type Stop = {
  id: StopId;
  name: string;
  text: string;
  kilometres: number;
  /** The distance, written as the language does it. */
  far: string;
  photos: Photo[];
};

export type FieldContent = {
  text: Pick<FieldText, 'heading' | 'lead' | 'me' | 'choose' | 'list' | 'article'>;
  evidence: typeof evidence;
  /** Where the line is drawn from, and its place on it, from 0 to 1. */
  home: { name: string; at: number };
  stops: Stop[];
};

const texts: Record<Locale, FieldText> = { en, 'pt-br': ptBr, es };
const files = import.meta.glob<string>('./data/*.avif', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});

/** Content of the section in one language, read while the page is prerendered. */
export function fieldFor(locale: Locale): FieldContent {
  const { stops: names, photos: said, ...text } = texts[locale];
  const number = new Intl.NumberFormat(locales[locale].lang, { maximumFractionDigits: 0 });
  const fileOf = (name: PhotoName, width: number) => files[`./data/${name}.${width}.avif`] ?? '';

  const shown = stops.map(({ id, photos: list }): Stop => {
    const kilometres = distance(places.home, places[id]);
    return {
      id,
      ...names[id],
      kilometres,
      far: `${number.format(kilometres)} km`,
      photos: list.map((name) => {
        const { me }: PhotoSource = photos[name];
        const srcSet = PHOTO_WIDTHS.map((width) => `${fileOf(name, width)} ${width}w`).join(', ');
        return {
          name,
          src: fileOf(name, PHOTO_WIDTHS[1]),
          srcSet,
          ...said[name],
          ...(me && { me: [...me] }),
        };
      }),
    };
  });
  const [west, east] = shown;
  return {
    text,
    evidence,
    home: { name: homeName, at: homeAt(west?.kilometres ?? 0, east?.kilometres ?? 1) },
    stops: shown,
  };
}
