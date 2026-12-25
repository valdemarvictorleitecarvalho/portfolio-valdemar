import type { PageText } from '../../model/page';

/** Words of the page in English. */
export default {
  role: 'Tech lead of the backend, in a team of 4 engineers',
  period: '2026, at VTEX Lab',
  problem:
    'Many AI tools offer to review pull requests, and each one says that it is good. VSentinel measures which ones find real problems, how long they take and how much of what they say is noise.',
  how: 'It is an experiment that can be repeated. There are 12 repositories, each with 8 known defects, one of each category. A run opens a pull request for each tool and asks for a review. Then a person marks which defects the tool found, and the metrics come from there.',
  nodes: {
    dashboard: 'Dashboard',
    rules: 'Rules',
    queue: 'Queue',
    github: 'GitHub',
    clock: 'Clock',
    database: 'PostgreSQL',
  },
  scenarios: {
    run: {
      name: 'A run, from start to end',
      steps: [
        'A person chooses repositories and tools, and starts a run.',
        'Each pull request becomes a job in a queue, which respects the limits of GitHub.',
        'The queue opens the pull requests and asks each tool for a review.',
        'When a tool answers, GitHub sends a message.',
        'The review is saved, with the time it took.',
        'A person marks which of the known defects it found. Accuracy, recall and F1 come from that.',
      ],
    },
    lost: {
      name: 'When a message is lost',
      steps: [
        'The pull request is open and the tool was asked for a review.',
        'The tool answers, but the message from GitHub never arrives.',
        'Every minute, a job looks for the reviews that are still missing.',
        'It asks GitHub directly and finds the answer.',
        'The review is saved by the same code as always. If the message arrives later, it changes nothing.',
      ],
    },
  },
  decisions: [
    {
      title: 'One port for every tool',
      text: 'Each AI tool is an adapter that knows how to ask for a review. No rule knows which tool it is talking to, so a new one does not touch the rules.',
      cost: 'The port only has what all the tools share. What is special about one of them stays out.',
    },
    {
      title: 'A message first, a clock behind it',
      text: 'GitHub tells us when a review arrives, which is fast. A job that runs every minute looks for what was lost, and both use the same code to save it.',
      cost: 'More calls to GitHub, and up to a minute of delay when a message is lost.',
    },
    {
      title: 'Silence is a result too',
      text: 'A tool that does not answer in 15 minutes counts as timed out. One that was never asked counts apart, because that is our configuration and not its behavior.',
      cost: 'An answer that takes longer than that looks like silence.',
    },
    {
      title: 'Cheap before always on',
      text: 'Asking for a review already means waiting, so a few minutes offline do not spoil an experiment. That is why I chose a single database, with backups, and a small cache, instead of two of everything. The cloud stays under $60 a month.',
      cost: 'If the machine of the database goes down, VSentinel waits for it to come back.',
    },
  ],
  result:
    'The backend was written test first and has 98% test coverage. Eight AI tools use the same port: Claude, CodeRabbit, Copilot, Gemini, Greptile, Qodo, Cursor Automations and Cursor Bugbot.',
  screens: {
    reviews: 'The list of reviews to evaluate, with filters by repository, reviewer and language.',
  },
  review: {
    sheet: 'A pull request',
    repository: 'repository 1 of 12',
    tool: 'Tool',
    commented: 'Tool {tool} commented',
    passed: 'passed',
    noise: 'false alarm',
    score: 'Tool {tool} found {found} of {all} defects. False alarms: {noise}.',
    sample: 'Sample code and results.',
    rivals: 'Tools measured',
    test: 'TEST',
    categories: {
      textual: 'Text',
      language: 'Language',
      check: 'Check',
      format: 'Formatting',
      organization: 'Organization',
      library: 'Libraries',
      logic: 'Logic',
      resource: 'Resources',
    },
  },
} satisfies PageText;
