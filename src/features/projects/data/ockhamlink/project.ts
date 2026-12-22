import type { ProjectFacts } from '../../model/project';

export default {
  title: 'OckhamLink',
  order: 2,
  code: 'https://github.com/valdemarvictorleitecarvalho/OckhamLink',
  sampleData: true,
  screens: [
    { name: 'short', width: 2560, height: 1600 },
    { name: 'resolve', width: 2560, height: 1600 },
  ],
  diagram: {
    width: 480,
    height: 360,
    solid: ['M130 180H164V96H190', 'M164 180H190', 'M310 180H350'],
    dashed: ['M310 96H405V264', 'M130 292H350'],
    accent: ['M245 206V264'],
    nodes: [
      { label: 'Browser', x: 18, y: 154, width: 112, height: 52 },
      { label: 'AWS S3', x: 190, y: 70, width: 120, height: 52 },
      { label: 'Cloud Run', x: 190, y: 154, width: 120, height: 52 },
      { label: 'Redis', x: 350, y: 154, width: 112, height: 52 },
      { label: 'GitHub Actions', x: 172, y: 264, width: 146, height: 52 },
    ],
  },
} satisfies ProjectFacts;
