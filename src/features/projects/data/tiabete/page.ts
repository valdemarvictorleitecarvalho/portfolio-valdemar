import type { PageFacts } from '../../model/page';

/** Facts of the page, the same in every language. */
export default {
  stack: ['React', 'TypeScript', 'Vite', 'Supabase', 'PostgreSQL', 'Capacitor'],
  credit: 'https://github.com/joaobrnd',
  gallery: [
    { name: 'meal', width: 1170, height: 2532 },
    { name: 'records', width: 1170, height: 2532 },
    { name: 'places', width: 1170, height: 2532 },
  ],
  curve: {
    day: [
      [7, 92],
      [8, 121],
      [9, 101],
      [10, 112],
      [12.5, 108],
      [13, 116],
      [14, 163],
      [15.5, 137],
      [17, 112],
      [19, 106],
      [20.5, 134],
      [22, 108],
    ],
    meals: [
      { id: 'breakfast', hour: 7.5, carbs: 42, units: 4 },
      { id: 'lunch', hour: 12.75, carbs: 28, units: 3 },
      { id: 'dinner', hour: 19.5, carbs: 37, units: 4 },
    ],
    goals: [70, 180],
    kept: 5,
    pantry: ['egg', 'bread', 'chicken', 'carrot', 'chickpea', 'avocado', 'salmon'],
    have: ['egg', 'bread', 'chicken'],
    recipes: [
      { id: 'toast', needs: ['egg', 'bread'] },
      { id: 'bowl', needs: ['chicken', 'carrot', 'chickpea'] },
      { id: 'salad', needs: ['carrot', 'avocado', 'chickpea'] },
      { id: 'salmon', needs: ['salmon', 'carrot'] },
    ],
    projects: 447,
    chosen: 102,
  },
  flow: {
    nodes: [{ id: 'app' }, { id: 'reader' }, { id: 'sensor' }, { id: 'database' }, { id: 'assistant' }],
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
