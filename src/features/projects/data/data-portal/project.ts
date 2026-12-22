import type { ProjectFacts } from '../../model/project';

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
