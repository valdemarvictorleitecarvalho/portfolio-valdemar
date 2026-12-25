import type { ProjectFacts } from '../../model/project';

/** Facts of the card, the same in every language. The build finds this file by its name. */
export default {
  title: 'VSentinel',
  order: 1,
  sampleData: true,
  screens: [
    { name: 'compare', width: 2560, height: 1600 },
    { name: 'review', width: 2560, height: 1600 },
    { name: 'run', width: 2560, height: 1600 },
  ],
} satisfies ProjectFacts;
