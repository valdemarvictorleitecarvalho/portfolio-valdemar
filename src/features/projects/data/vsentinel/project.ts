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
  // Ports and adapters: the domain in the middle, and what it talks to around it.
  diagram: {
    width: 480,
    height: 360,
    solid: ['M240 84 324 132V228L240 276 156 228V132Z'],
    dashed: ['M96 80 172 130', 'M96 280 172 230', 'M384 80 308 130', 'M384 280 308 230'],
    accent: ['M240 128 286 154V206L240 232 194 206V154Z'],
    nodes: [
      { label: 'domain', x: 194, y: 154, width: 92, height: 52, bare: true },
      { label: 'GitHub', x: 20, y: 48, width: 112, height: 52 },
      { label: 'HTTP API', x: 20, y: 260, width: 112, height: 52 },
      { label: 'AI reviewers', x: 340, y: 48, width: 124, height: 52 },
      { label: 'PostgreSQL', x: 340, y: 260, width: 124, height: 52 },
    ],
  },
} satisfies ProjectFacts;
