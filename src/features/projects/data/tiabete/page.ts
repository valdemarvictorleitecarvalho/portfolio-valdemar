import type { PageFacts } from '../../model/page';

export default {
  stack: ['React', 'TypeScript', 'Vite', 'Supabase', 'PostgreSQL', 'Capacitor'],
  credit: 'https://github.com/Joaogomesbrandao',
  gallery: [
    { name: 'meal', width: 1170, height: 2532 },
    { name: 'records', width: 1170, height: 2532 },
    { name: 'places', width: 1170, height: 2532 },
  ],
  flow: {
    nodes: [
      { id: 'app', at: [0, 1], core: true },
      { id: 'reader', at: [1, 0] },
      { id: 'sensor', at: [2, 0] },
      { id: 'database', at: [2, 1] },
      { id: 'assistant', at: [1, 2] },
    ],
    scenarios: [
      {
        id: 'reading',
        steps: [
          { from: 'app', to: 'reader' },
          { from: 'reader', to: 'sensor' },
          { from: 'sensor', to: 'reader' },
          { from: 'reader', to: 'app' },
          { from: 'app', to: 'database' },
        ],
      },
      {
        id: 'silence',
        steps: [
          { from: 'app', to: 'reader' },
          { from: 'reader', to: 'sensor', lost: true },
          { from: 'app', to: 'database' },
          { from: 'database', to: 'app' },
        ],
      },
      {
        id: 'question',
        steps: [
          { from: 'app', to: 'assistant' },
          { from: 'assistant', to: 'app' },
        ],
      },
    ],
  },
} satisfies PageFacts;
