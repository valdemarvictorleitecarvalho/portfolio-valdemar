import { type Locale, locales } from '@/config/locales';
import { CELL_ASPECT } from '@/features/portrait';
import { en } from './data/en';
import { es } from './data/es';
import * as pieces from './data/map.generated';
import { PHOTO_WIDTHS, type PhotoName, type PhotoSource, photos } from './data/photos';
import { evidence, homeName, places, type StopId, stops } from './data/places';
import { ptBr } from './data/pt-br';
import type { FieldText } from './model/field-text';
import { placeOn } from './model/map';
import { distance } from './model/scale';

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
  /** Whether public pages confirm the trip, which are then linked next to it. */
  confirmed: boolean;
};

type Point = { x: number; y: number };

/** What the build prepares for the section, so the visitor downloads one language. */
export type FieldContent = {
  /** Language of the page, for the numbers that change while the visitor scrolls. */
  lang: string;
  text: Pick<FieldText, 'heading' | 'ems' | 'lead' | 'me' | 'choose' | 'list' | 'article'>;
  evidence: typeof evidence;
  home: string;
  /** Shape of the map and places on it, as fractions, so they are right before anything is drawn. */
  map: { ratio: number; home: Point; end: Point; lens: { ratio: number; home: Point; end: Point } };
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

  const shown = stops.map(({ id, photos: list, confirmed }): Stop => {
    const kilometres = distance(places.home, places[id]);
    return {
      id,
      confirmed,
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
  const { desktop: country, paraiba } = pieces;
  const ratioOf = ({ columns, rows }: typeof country) => columns / (rows * CELL_ASPECT);
  const map = {
    ratio: ratioOf(country),
    home: placeOn(country, places.home),
    end: placeOn(country, places['sao-paulo']),
    lens: {
      ratio: ratioOf(paraiba),
      home: placeOn(paraiba, places.home),
      end: placeOn(paraiba, places['joao-pessoa']),
    },
  };
  return { lang: locales[locale].lang, text, evidence, home: homeName, map, stops: shown };
}
