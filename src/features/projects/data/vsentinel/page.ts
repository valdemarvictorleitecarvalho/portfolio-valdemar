import type { PageFacts } from '../../model/page';

export default {
  stack: ['NestJS', 'TypeScript', 'Prisma', 'PostgreSQL', 'Redis', 'BullMQ', 'Docker', 'Pulumi', 'AWS'],
  gallery: [{ name: 'reviews', width: 2560, height: 1600 }],
  flow: {
    nodes: [
      { id: 'dashboard', at: [0, 1] },
      { id: 'rules', at: [1, 1], core: true },
      { id: 'queue', at: [1, 0] },
      { id: 'github', at: [2, 1] },
      { id: 'clock', at: [0, 2] },
      { id: 'database', at: [1, 2] },
    ],
    scenarios: [
      {
        id: 'run',
        steps: [
          { from: 'dashboard', to: 'rules' },
          { from: 'rules', to: 'queue' },
          { from: 'queue', to: 'github' },
          { from: 'github', to: 'rules' },
          { from: 'rules', to: 'database' },
          { from: 'dashboard', to: 'rules' },
        ],
      },
      {
        id: 'lost',
        steps: [
          { from: 'queue', to: 'github' },
          { from: 'github', to: 'rules', lost: true },
          { from: 'clock', to: 'rules' },
          { from: 'rules', to: 'github' },
          { from: 'rules', to: 'database' },
        ],
      },
    ],
  },
} satisfies PageFacts;
