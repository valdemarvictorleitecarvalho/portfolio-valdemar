import type { ProjectFacts } from '../../model/project';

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
