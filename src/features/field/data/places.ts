import type { Place } from '../model/scale';
import type { PhotoName } from './photos';

/** Centre of each city. */
export const places = {
  home: { latitude: -7.2307, longitude: -35.8817 },
  'sao-paulo': { latitude: -23.5505, longitude: -46.6333 },
  'joao-pessoa': { latitude: -7.1195, longitude: -34.845 },
} satisfies Record<string, Place>;
/** A proper name, so it is the same in every language. */
export const homeName = 'Campina Grande';

/** Where the work took Valdemar, in the order of the trips. The first photo of each one starts in the large place. */
export const stops = [
  { id: 'joao-pessoa', photos: ['talk', 'team', 'kitchen', 'shoreline', 'sea', 'sign'], confirmed: false },
  // A public list and an article confirm this trip: see `evidence`.
  { id: 'sao-paulo', photos: ['campus', 'usp', 'claro', 'coding'], confirmed: true },
] as const satisfies readonly {
  id: keyof typeof places;
  photos: readonly PhotoName[];
  confirmed: boolean;
}[];

/** Taken from the list, so every language has to describe every stop. */
export type StopId = (typeof stops)[number]['id'];

/** Public pages that confirm what the section says. Both are in Portuguese. */
export const evidence = {
  list: 'https://www.institutoclaro.org.br/campus-mobile/noticias/com-recorde-de-inscritos-veja-os-selecionados-para-a-14a-edicao-do-campus-mobile/',
  article: {
    address: 'https://www.plurale.com.br/site/noticias-detalhes.php?cod=24386&codSecao=5',
    title: 'Universitários e recém-formados podem concorrer a uma viagem ao Vale do Silício',
  },
} as const;
