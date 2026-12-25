import type { ProjectText } from '../../model/project';

/** Words of the card in English. */
export default {
  summary:
    'Data discovery and governance at VTEX, for 1,109 users across 250 groups. I built the React frontend with the team and integrated its AI agent.',
  screens: {
    agent: 'The AI agent answering which access groups fit the person, next to the shortcuts of the portal.',
    tables: 'The list of data tables, with search and descriptions.',
    groups: 'The list of access groups and how many tables each one has.',
  },
} satisfies ProjectText;
