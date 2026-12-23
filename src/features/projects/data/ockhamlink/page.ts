import type { PageFacts } from '../../model/page';

export default {
  stack: ['React', 'TypeScript', 'Vite', 'NestJS', 'Redis', 'Sqids', 'Docker', 'AWS S3', 'Google Cloud Run'],
  gallery: [{ name: 'home', width: 2560, height: 1600 }],
  flow: {
    nodes: [
      { id: 'site', at: [0, 1] },
      { id: 'api', at: [1, 1], core: true },
      { id: 'redis', at: [2, 1] },
      { id: 'github', at: [1, 0] },
      { id: 'qr', at: [0, 2] },
    ],
    scenarios: [
      {
        id: 'shorten',
        steps: [
          { from: 'site', to: 'api' },
          { from: 'api', to: 'redis' },
          { from: 'redis', to: 'api' },
          { from: 'api', to: 'redis' },
          { from: 'api', to: 'site' },
          { from: 'site', to: 'qr' },
        ],
      },
      {
        id: 'unknown',
        steps: [
          { from: 'site', to: 'api' },
          { from: 'api', to: 'redis' },
          { from: 'redis', to: 'api', lost: true },
          { from: 'api', to: 'site' },
        ],
      },
      {
        id: 'deploy',
        steps: [
          { from: 'github', to: 'api' },
          { from: 'github', to: 'site' },
        ],
      },
    ],
  },
} satisfies PageFacts;
