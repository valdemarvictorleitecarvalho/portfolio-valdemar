import type { ProjectFacts } from '../../model/project';

/** Facts of the card, the same in every language. The build finds this file by its name. */
export default {
  title: 'OckhamLink',
  order: 2,
  code: 'https://github.com/valdemarvictorleitecarvalho/OckhamLink',
  sampleData: true,
  screens: [
    { name: 'short', width: 2560, height: 1600 },
    { name: 'resolve', width: 2560, height: 1600 },
  ],
} satisfies ProjectFacts;
