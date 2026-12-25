import type { PageFacts } from '../../model/page';

/** Facts of the page, the same in every language. */
export default {
  stack: ['NestJS', 'TypeScript', 'Prisma', 'PostgreSQL', 'Redis', 'BullMQ', 'Docker', 'Pulumi', 'AWS'],
  gallery: [{ name: 'reviews', width: 2560, height: 1600 }],
  flow: {
    nodes: [
      { id: 'dashboard' },
      { id: 'rules' },
      { id: 'queue' },
      { id: 'github' },
      { id: 'clock' },
      { id: 'database' },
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
  // Invented code with one known defect of each category, and invented results.
  review: {
    code: [
      { line: '// returns the tax of the cart', defect: 'textual' },
      { line: 'export function total(user, items) {' },
      { line: '  var sum = 0;', defect: 'language' },
      { line: '  for (let i = 0; i <= items.length; i++) {', defect: 'logic' },
      { line: '    sum += items[i].price;' },
      { line: '  }' },
      { line: '  const city = user.address.city;', defect: 'check' },
      { line: '        const rate = rates[city];', defect: 'format' },
      { line: '  const log = fs.openSync("log", "a");', defect: 'resource' },
      { line: '  const year = new Date().getYear();', defect: 'library' },
      { line: '  audit(log, year, city);' },
      { line: '  return sum + sum * rate;', defect: 'organization' },
      { line: '}' },
    ],
    tools: [
      { name: 'A', found: [0, 3, 6, 8, 11], noise: [4] },
      { name: 'B', found: [2, 3, 9], noise: [] },
      { name: 'C', found: [0, 2, 3, 6, 7, 9], noise: [1, 4, 10] },
    ],
    rivals: [
      'Claude',
      'CodeRabbit',
      'Copilot',
      'Gemini',
      'Greptile',
      'Qodo',
      'Cursor Automations',
      'Cursor Bugbot',
    ],
    figure: '98%',
    moments: {
      run: [
        { drawing: true },
        { drawing: true, queued: true },
        { queued: true },
        { queued: true, message: 'sent' },
        { queued: true, message: 'sent' },
        { queued: true, message: 'sent', judged: true },
      ],
      lost: [
        {},
        { message: 'lost' },
        { message: 'lost', sweep: true },
        { message: 'sent' },
        { message: 'sent', judged: true },
      ],
    },
  },
} satisfies PageFacts;
