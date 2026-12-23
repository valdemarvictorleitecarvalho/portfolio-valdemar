import type { PageFacts } from '../../model/page';

export default {
  stack: ['React', 'TypeScript', 'TanStack Query', 'Vercel AI SDK', 'Shoreline', 'OIDC', 'Vitest'],
  gallery: [{ name: 'table', width: 2560, height: 1600 }],
  flow: {
    nodes: [
      { id: 'portal', at: [0, 1], core: true },
      { id: 'memory', at: [0, 0] },
      { id: 'api', at: [1, 1] },
      { id: 'catalog', at: [2, 0] },
      { id: 'groups', at: [2, 1] },
      { id: 'agent', at: [1, 2] },
    ],
    scenarios: [
      {
        id: 'search',
        steps: [
          { from: 'portal', to: 'memory' },
          { from: 'portal', to: 'api' },
          { from: 'api', to: 'catalog' },
          { from: 'api', to: 'portal' },
          { from: 'portal', to: 'memory' },
        ],
      },
      {
        id: 'access',
        steps: [
          { from: 'portal', to: 'agent' },
          { from: 'agent', to: 'portal' },
          { from: 'portal', to: 'api' },
          { from: 'api', to: 'groups' },
          { from: 'portal', to: 'memory' },
        ],
      },
      {
        id: 'stop',
        steps: [
          { from: 'portal', to: 'agent' },
          { from: 'agent', to: 'portal' },
          { from: 'agent', to: 'portal', lost: true },
        ],
      },
    ],
  },
} satisfies PageFacts;
