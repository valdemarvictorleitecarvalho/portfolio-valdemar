import type { ProjectFacts } from '../../model/project';

/** Facts of the card, the same in every language. The build finds this file by its name. */
export default {
  title: 'Data Portal',
  order: 3,
  sampleData: true,
  screens: [
    { name: 'agent', width: 2560, height: 1600 },
    { name: 'tables', width: 2560, height: 1600 },
    { name: 'groups', width: 2560, height: 1600 },
  ],
} satisfies ProjectFacts;
