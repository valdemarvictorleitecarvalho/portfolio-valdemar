import type { ProjectFacts } from '../../model/project';

/** Facts of the card, the same in every language. The build finds this file by its name. */
export default {
  title: 'TiaBete',
  order: 4,
  code: 'https://github.com/valdemarvictorleitecarvalho/TiaBete-App',
  sampleData: true,
  screens: [
    { name: 'home', width: 1170, height: 2532 },
    { name: 'recipe', width: 1170, height: 2532 },
    { name: 'chat', width: 1170, height: 2532 },
    { name: 'community', width: 1170, height: 2532 },
  ],
} satisfies ProjectFacts;
