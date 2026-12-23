import type { PageText } from '../../model/page';

export default {
  role: 'Frontend software engineer, in a team at VTEX Lab',
  period: 'May 2025 to January 2026',
  problem:
    'The data of VTEX is in many tables, and the tools to use it in many places. Whoever needed a number had to know where it lives and whom to ask for access. Data Portal puts the search, the access and the tools in one place.',
  how: 'It is a React app with Shoreline, the design system of VTEX. An API knows the catalog and the access groups. An AI agent answers beside any page, in parts, while it writes.',
  nodes: {
    portal: 'Portal',
    memory: 'Memory',
    api: 'API',
    catalog: 'Catalog',
    groups: 'Groups',
    agent: 'Agent',
  },
  scenarios: {
    search: {
      name: 'Looking for a table',
      steps: [
        'The person searches, and the portal first looks at what it already keeps.',
        'It is not there. The request only leaves when they stop typing.',
        'The API searches the catalog, by the name of the table or of who takes care of it.',
        'Twenty tables come back at a time.',
        'The portal keeps this page for twenty minutes and already asks for the next one.',
      ],
    },
    access: {
      name: 'Asking for access',
      steps: [
        'Before the request, the portal offers to ask the agent which groups fit the person.',
        'The answer arrives in parts, and only what is whole is shown.',
        'The person asks for access: to a group or only to that table.',
        'The request is pending.',
        'The portal forgets what it knew about the table, to show it right away.',
      ],
    },
    stop: {
      name: 'Stopping an answer',
      steps: [
        'The question goes to the agent.',
        'The answer starts to arrive.',
        'The person presses stop. The rest no longer arrives, and what was shown stays.',
      ],
    },
  },
  decisions: [
    {
      title: 'A group before an exception',
      text: 'Whoever asks for access to a table first gets a suggestion: a group may already give that access. The agent shows the groups that fit the person. This keeps access in groups, which are easier to govern than loose requests.',
      cost: 'One more step for who already knows what they want. The direct request is still beside it.',
    },
    {
      title: 'Only whole text on the screen',
      text: 'The answer of the agent arrives in pieces, and a piece can cut a link or a list in half. The portal holds what is incomplete and only shows it once it closes.',
      cost: 'The text moves in steps, and not letter by letter.',
    },
    {
      title: 'Twenty minutes count as now',
      text: 'A list of tables changes little during the day. The portal keeps each page for twenty minutes and asks for the next one while the person reads, so going forward is immediate.',
      cost: 'A new table can take twenty minutes to appear. A request for access does not wait: it clears what was kept.',
    },
  ],
  result:
    'It is the data discovery and governance platform of VTEX, for 1,109 users across 250 groups. The agent answers in natural language, beside any page.',
  screens: {
    table: 'The page of a table, with its description, its columns and the button to ask for access.',
  },
} satisfies PageText;
