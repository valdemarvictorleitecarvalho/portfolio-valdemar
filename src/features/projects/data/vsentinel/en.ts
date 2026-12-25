import type { ProjectText } from '../../model/project';

/** Words of the card in English. */
export default {
  summary:
    'An AI code review platform that runs tools such as CodeRabbit, Copilot and Gemini on the same change. I led a team of 4 engineers on the backend: NestJS, hexagonal architecture and 98% test coverage.',
  screens: {
    compare: 'AI review tools compared side by side, with charts of ratings and execution time.',
    review:
      'A code change with the comment of an AI reviewer below it, and the list of issues a person can mark.',
    run: 'Repositories and AI tools to choose from before running a test.',
  },
} satisfies ProjectText;
