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
  diagram: {
    width: 480,
    height: 360,
    solid: ['M150 110H330V250H150Z'],
    dashed: ['M150 180H102', 'M330 146H366', 'M330 220H366', 'M240 110V76'],
    accent: ['M170 200H280', 'M170 222H310'],
    nodes: [
      { label: 'React app', x: 150, y: 120, width: 180, height: 60, bare: true },
      { label: 'SSO', x: 18, y: 138, width: 84, height: 84, round: true },
      { label: 'Tables', x: 366, y: 120, width: 96, height: 52 },
      { label: 'Groups', x: 366, y: 194, width: 96, height: 52 },
      { label: 'AI agent', x: 180, y: 24, width: 120, height: 52 },
    ],
  },
} satisfies ProjectFacts;
