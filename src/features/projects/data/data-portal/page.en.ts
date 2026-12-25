import type { PageText } from '../../model/page';

/** Words of the page in English. */
export default {
  vault: {
    search: {
      label: 'Search by the name of the table or of who takes care of it',
      find: 'Search for the daily sales table',
      waiting: 'Waiting for you to stop typing.',
      none: 'No table with that name.',
      one: '1 table',
      many: '{count} tables',
      note: 'Invented names. In the portal, the request only leaves when the person stops typing, and twenty tables come back at a time.',
    },
    sheet: {
      about: 'Sales added up by day: revenue, units and orders. Updated every day.',
      note: 'The description and the columns are there for everyone. The data, only with access. The rows are invented.',
      states: {
        none: 'No access',
        pending: 'Pending',
        granted: 'Granted',
      },
    },
    desk: {
      found: 'You found the table, but you cannot read its data.',
      ask: 'Request access',
      warning:
        'A group suggested for your profile may already give access to this table. Check before asking.',
      suggest: 'See the suggested groups',
      only: 'Ask for this table only',
      agent: 'Agent',
      writing: 'Writing.',
      stop: 'Stop',
      join: 'Ask to join {group}',
      reasonGroup: 'Why do you need to join {group}?',
      reasonTable: 'Why do you need {table}?',
      reason: 'To follow the sales of the week',
      send: 'Send the request',
      pending: 'Request sent. It stays pending until a VTEX colleague approves it.',
      approve: 'Approve as that colleague',
      openedGroup: 'The group opened {count} tables, this one among them.',
      openedOne: 'The request opened 1 table. The next one needs another request.',
      again: 'Start again',
    },
    answer: [
      'Two groups fit ',
      'your profile.\n',
      '- `sales_readers` has ',
      '14 tables, among them ',
      '`fact_sales_daily`.\n',
      '- [store_analytics](',
      '/groups/store',
      '_analytics) has 9 tables ',
      'about stores and channels.\n',
      'Joining the first one ',
      'gives you this table.',
    ],
    toys: {
      loose: 'Loose requests',
      group: 'One group',
      looseSay: 'Each lit square is a request that someone had to approve.',
      groupSay:
        'The three people in sales_readers have the 14 tables, and there is a single place to review.',
      receive: 'Receive the answer',
      arrived: 'What has arrived',
      seen: 'What the person sees',
      held: 'The marked piece waits: it is still cut in half.',
      complete: 'Everything that arrived is on the screen.',
      after: 'Come back to the list after {minutes} min',
      remembered: 'The list comes from memory.',
      instant: 'It is there at once, with no request to the API.',
      asked: 'The portal asks again.',
      cleared: 'The request for access cleared what was kept.',
      expired: 'The twenty minutes are over.',
      before: 'Ask for access before coming back',
      without: 'Come back without asking for access',
    },
    crowd: {
      people: '1,109 people',
      groups: '250 groups',
      label: '1,109 dots, one for each person, that gather into 250 groups.',
      note: 'One dot for each person. Who is in each group is invented.',
    },
  },
  role: 'Frontend software engineer, in a team at VTEX Lab',
  period: 'May 2025 to January 2026',
  problem:
    'The data of VTEX is in many tables, and the tools to use it in many places. Whoever needed a number had to know where it lives and whom to ask for access. Data Portal puts the search, the access and the tools in one place.',
  how: 'It is a React app with Shoreline, the design system of VTEX. An API knows the catalog and the access groups. An AI agent answers beside any page, in parts, while it writes.',
  decisions: [
    {
      title: 'A group before an exception',
      text: 'Whoever asks for access to a table first gets a suggestion: a group may already give that access. The agent shows the groups that fit the person. This keeps access in groups, which are easier to govern than loose requests.',
      cost: 'One more step for someone who already knows what they want. The direct request is still beside it.',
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
