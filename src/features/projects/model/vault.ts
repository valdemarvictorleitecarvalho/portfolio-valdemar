/** A table of the catalog, as the search sees it. */
export type Table = { name: string; owner: string };

const KINDS = ['dim', 'fact', 'stg', 'vw', 'fct'];
const SUBJECTS = [
  'sales',
  'clicks',
  'products',
  'users',
  'orders',
  'stores',
  'payments',
  'sessions',
  'inventory',
  'tickets',
  'campaigns',
  'sellers',
];
const ENDS = ['daily', 'snapshot', 'summary', 'history', 'raw', 'monthly', 'events'];
const OWNERS = [
  'data_platform_team',
  'finance_analytics',
  'marketing_analytics',
  'product_insights',
  'supply_chain_team',
  'customer_support',
];
const SIZE = 260;
/** Where the table of the story stands, far enough from the start to be looked for. */
const PLACE = 61;

const pick = (list: readonly string[], i: number) => list[i % list.length] ?? '';

/** An invented catalog, always the same, where only one name answers to the table of the story. */
export function catalog(target: string): Table[] {
  const tables = Array.from({ length: SIZE }, (_, i) => {
    const name = `${pick(KINDS, i * 3)}_${pick(SUBJECTS, i * 7)}_${pick(ENDS, i * 5)}_${(i % 9) + 1}`;
    return {
      name: name.startsWith(target) ? name.replace('daily', 'weekly') : name,
      owner: pick(OWNERS, i * 5 + (i >> 3)),
    };
  });
  tables.splice(PLACE, 0, { name: target, owner: pick(OWNERS, 1) });
  return tables;
}

/** The places of the tables that answer to a search, by their name or by who takes care of them. */
export function search(tables: readonly Table[], query: string): number[] {
  const asked = query.trim().toLowerCase();
  if (!asked) return [];
  return tables.flatMap(({ name, owner }, i) => (name.includes(asked) || owner.includes(asked) ? [i] : []));
}

/** Whether a text can be shown as it is, with nothing in it cut in half. Only its last line can still grow. */
function isWhole(text: string): boolean {
  const line = text.slice(text.lastIndexOf('\n') + 1);
  const openItem = line.startsWith('- ');
  const openLink = /\[[^\]]*(\](\([^)]*)?)?$/.test(line);
  const openCode = line.split('`').length % 2 === 0;
  return !openItem && !openLink && !openCode;
}

/** What is on the screen after `count` pieces of an answer arrived: the longest start of it that is whole. */
export function shown(pieces: readonly string[], count: number): string {
  for (let i = Math.min(count, pieces.length); i > 0; i--) {
    const text = pieces.slice(0, i).join('');
    if (isWhole(text)) return text;
  }
  return '';
}

/** What the visitor asked for: to join a group, or one table. */
export type Request = 'group' | 'table';

/** The tables that an approved request opens. */
export const opened = (request: Request, table: string, others: readonly string[]): string[] =>
  request === 'group' ? [table, ...others] : [table];

/** Whether a list still comes from the memory of the page, or has to be asked for again. */
export const fromMemory = (minutes: number, kept: number, askedForAccess: boolean) =>
  !askedForAccess && minutes < kept;

/** The group of a person and the place in it. People next to each other go to groups that are far apart. */
export function seat(person: number, people: number, groups: number): { group: number; place: number } {
  // 467 has no divisor in common with 1,109, so every person gets a different turn.
  const turn = (person * 467) % people;
  return { group: turn % groups, place: Math.floor(turn / groups) };
}

/** Invented rows of daily sales: day, revenue, units and orders. */
export const rows = (count: number): string[][] =>
  Array.from({ length: count }, (_, i) => {
    const revenue = 48200 + ((i * 7919) % 21000);
    return [
      `2026-12-${String(23 - i).padStart(2, '0')}`,
      revenue.toFixed(2),
      `${1310 + ((i * 433) % 620)}`,
      `${610 + ((i * 191) % 240)}`,
    ];
  });

/** The cover of a name: whole while the name enters, gone before it reaches the middle of the window. */
export const coverDrawn = (top: number, _height: number, viewport: number) =>
  Math.min(1, Math.max(0, (viewport * 0.88 - top) / (viewport * 0.3)));
