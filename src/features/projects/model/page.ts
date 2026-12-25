import { z } from 'zod';
import type { Locale } from '@/config/locales';
import {
  buildProjects,
  buildScreens,
  check,
  type Project,
  type ProjectScreen,
  type ProjectSource,
  screenFacts,
} from './project';

const words = z.string().min(1);

/** What the sheet on the stage shows at one step. */
const moment = z.strictObject({
  /** Only its drawing is there: the pull request does not exist yet. */
  drawing: z.boolean().optional(),
  queued: z.boolean().optional(),
  message: z.enum(['sent', 'lost']).optional(),
  sweep: z.boolean().optional(),
  judged: z.boolean().optional(),
});

const lines = z.array(z.number().int().min(0));

/** A pull request reviewed on a stage, instead of the drawing of the system. The code and results are invented. */
const reviewFacts = z.strictObject({
  code: z.array(z.strictObject({ line: z.string(), defect: words.optional() })).min(1),
  tools: z.array(z.strictObject({ name: words, found: lines, noise: lines })).min(1),
  /** The real tools that are measured. */
  rivals: z.array(words).min(1),
  /** The number of the result, written large with the word for test. */
  figure: words,
  /** For each scenario, one moment per step. */
  moments: z.record(z.string(), z.array(moment)),
});

const reviewText = z.strictObject({
  sheet: words,
  repository: words,
  tool: words,
  commented: words,
  passed: words,
  noise: words,
  score: words,
  sample: words,
  rivals: words,
  test: words,
  categories: z.record(z.string(), words),
});

/** A page told with a razor: what is left over is cut, and the system is a shortener that works on the page. */
const cutFacts = z.strictObject({
  /** The address that the reader cuts, an example. */
  long: z.url(),
  /** What a short link starts with. */
  domain: words,
  /** The counter before the first link, and the addresses cut before the page opens. The last one is the short link above. */
  counter: z.number().int().min(0),
  saved: z.array(z.url()).min(1),
  /** What the field starts with. */
  input: z.url(),
  /** A code that nothing was saved with. */
  unknown: z.string().length(6),
  /** The two clouds, in the order of their texts. */
  clouds: z.tuple([words, words]),
});

const cutText = z.strictObject({
  /** The long address before each name. */
  excess: z.strictObject({ problem: words, how: words, decisions: words, result: words, screens: words }),
  blade: words,
  long: words,
  reveal: words,
  hide: words,
  address: words,
  shorten: words,
  both: words,
  missing: words,
  counter: words,
  memory: words,
  open: words,
  note: words,
  refused: words,
  asked: words,
  existed: words,
  counted: words,
  named: words,
  stored: words,
  together: words,
  separate: words,
  requested: words,
  found: words,
  lost: words,
  /** What each cloud receives when something changes. */
  clouds: z.tuple([words, words]),
  wipe: words,
  sides: z.tuple([words, words]),
});

/** A page told with a cover: what cannot be read is under it, until the access arrives. Names and rows are invented. */
const vaultFacts = z.strictObject({
  /** The table of the story, and the names of its columns. */
  table: words,
  columns: z.array(words).min(1),
  /** The group that the agent suggests, and the other tables that it opens. */
  group: words,
  opens: z.array(words).min(1),
  /** Who is shown asking for access, loose or in a group. */
  team: z.array(words).min(1),
  people: z.number().int().positive(),
  groups: z.number().int().positive(),
  /** For how long the portal keeps a list. */
  minutes: z.number().int().positive(),
});

const vaultText = z.strictObject({
  search: z.strictObject({
    label: words,
    find: words,
    waiting: words,
    none: words,
    one: words,
    many: words,
    note: words,
  }),
  sheet: z.strictObject({
    about: words,
    note: words,
    states: z.strictObject({ none: words, pending: words, granted: words }),
  }),
  desk: z.strictObject({
    found: words,
    ask: words,
    warning: words,
    suggest: words,
    only: words,
    agent: words,
    writing: words,
    stop: words,
    join: words,
    reasonGroup: words,
    reasonTable: words,
    reason: words,
    send: words,
    pending: words,
    approve: words,
    openedGroup: words,
    openedOne: words,
    again: words,
  }),
  /** The answer of the agent, in the pieces that it arrives in. */
  answer: z.array(z.string().min(1)).min(1),
  toys: z.strictObject({
    loose: words,
    group: words,
    looseSay: words,
    groupSay: words,
    receive: words,
    arrived: words,
    seen: words,
    held: words,
    complete: words,
    after: words,
    remembered: words,
    instant: words,
    asked: words,
    cleared: words,
    expired: words,
    before: words,
    without: words,
  }),
  crowd: z.strictObject({ people: words, groups: words, label: words, note: words }),
});

/** A page told with a line of glucose: the day, the meals and the pantry are invented. */
const curveFacts = z.strictObject({
  /** The readings of one day, as hour and mg/dL, in order. */
  day: z.array(z.tuple([z.number(), z.number()])).min(2),
  meals: z
    .array(z.strictObject({ id: words, hour: z.number(), carbs: z.number(), units: z.number() }))
    .min(1),
  /** The goals of the app for a person who did not set their own. */
  goals: z.tuple([z.number(), z.number()]),
  /** For how many minutes the app keeps a reading of the sensor. */
  kept: z.number().int().positive(),
  pantry: z.array(words).min(1),
  /** What the pantry starts with. */
  have: z.array(words),
  recipes: z.array(z.strictObject({ id: words, needs: z.array(words).min(1) })).min(1),
  /** The projects of the programme, and how many became semifinalists. */
  projects: z.number().int().positive(),
  chosen: z.number().int().positive(),
});

const curveText = z.strictObject({
  day: z.strictObject({
    apart: words,
    joined: words,
    hours: words,
    loose: words,
    after: words,
    before: words,
    note: words,
    unit: words,
    meals: z.record(z.string(), z.strictObject({ mark: words, name: words })),
  }),
  meter: z.strictObject({
    about: words,
    reading: words,
    min: words,
    max: words,
    low: words,
    inside: words,
    high: words,
  }),
  toys: z.strictObject({
    one: words,
    byMeal: words,
    covers: words,
    grams: words,
    allDay: words,
    mealNames: z.array(words).min(1),
    later: words,
    off: words,
    on: words,
    saved: words,
    sensor: words,
    written: words,
    pantry: words,
    bank: words,
    phone: words,
    count: words,
    nothing: words,
    note: words,
    ingredients: z.record(z.string(), words),
    recipes: z.record(z.string(), words),
  }),
  ruler: z.strictObject({ label: words, projects: words, chosen: words }),
});

const factsSchema = z.strictObject({
  review: reviewFacts.optional(),
  cut: cutFacts.optional(),
  vault: vaultFacts.optional(),
  curve: curveFacts.optional(),
  /** Screens that only the page shows, after the ones of the home. */
  gallery: z.array(screenFacts).default([]),
  /** Technologies, in the order they matter. */
  stack: z.array(words).min(1),
  /** Someone else's work inside the project, with a public address. */
  credit: z.url().optional(),
  /** The parts of the system, and what goes between them. A page with a `cut` or a `vault` has no need of them. */
  flow: z
    .strictObject({
      nodes: z.array(
        z.strictObject({
          id: words,
        }),
      ),
      scenarios: z
        .array(
          z.strictObject({
            id: words,
            steps: z.array(z.strictObject({ from: words, to: words, lost: z.boolean().optional() })).min(1),
          }),
        )
        .min(1),
    })
    .optional(),
});

const textSchema = z.strictObject({
  review: reviewText.optional(),
  cut: cutText.optional(),
  vault: vaultText.optional(),
  curve: curveText.optional(),
  role: words,
  period: words,
  problem: words,
  how: words,
  /** Name of each part of the system. */
  nodes: z.record(z.string(), words).default({}),
  /** Name of each scenario, and what happens at each of its steps. */
  scenarios: z.record(z.string(), z.strictObject({ name: words, steps: z.array(words) })).default({}),
  decisions: z.array(z.strictObject({ title: words, text: words, cost: words })).min(1),
  result: words,
  /** Goes with the address in `credit`. */
  credit: words.optional(),
  screens: z.record(z.string(), words).default({}),
});

/** What the page of a project has in every language. Written in `data/<slug>/page.ts`. */
export type PageFacts = z.input<typeof factsSchema>;

/** What the page of a project says in one language. Written in `data/<slug>/page.<locale>.ts`. */
export type PageText = z.input<typeof textSchema>;

/** A scenario ready to be played. */
export type Scenario = {
  id: string;
  name: string;
  steps: { from: string; to: string; lost?: boolean; text: string }[];
};

type Moment = z.output<typeof moment>;

/** The stage of a reviewed pull request, ready to be shown in one language. */
export type Review = {
  code: { line: string; defect?: string }[];
  tools: { name: string; found: number[]; noise: number[] }[];
  rivals: string[];
  figure: string;
  words: Omit<z.output<typeof reviewText>, 'categories'>;
  scenarios: { id: string; name: string; steps: { text: string; moment: Moment }[] }[];
};

/** The razor page, ready to be shown in one language. */
export type Cut = z.output<typeof cutFacts> & { words: z.output<typeof cutText> };

/** The page told with a cover, ready to be shown in one language. */
export type Vault = z.output<typeof vaultFacts> & { words: z.output<typeof vaultText> };

/** The page told with a line of glucose, ready to be shown in one language. */
export type Curve = z.output<typeof curveFacts> & { words: z.output<typeof curveText> };

/** The page of a project in one language. */
export type ProjectPage = {
  review?: Review;
  cut?: Cut;
  vault?: Vault;
  curve?: Curve;
  project: Project;
  role: string;
  period: string;
  problem: string;
  how: string;
  stack: string[];
  flow?: {
    nodes: { id: string; name: string }[];
    scenarios: Scenario[];
  };
  decisions: { title: string; text: string; cost: string }[];
  result: string;
  credit?: { text: string; address: string };
  gallery: ProjectScreen[];
  /** Project to read after this one, when there is another with a page. */
  next?: { slug: string; title: string };
};

/** Finds a text by its key, or says which one the file forgot. */
function find<T>(texts: Record<string, T>, key: string, where: string): T {
  const text = texts[key];
  if (text === undefined) throw new Error(`Project ${where} has no text for ${key}`);
  return text;
}

/** Validates and joins the page of a project. A mistake in the content stops the build. */
export function buildPage(
  locale: Locale,
  slug: string,
  sources: Record<string, ProjectSource>,
): ProjectPage | undefined {
  const source = sources[slug];
  if (source?.page === undefined) return undefined;
  const pages = buildProjects(locale, sources).filter(({ hasPage }) => hasPage);
  const index = pages.findIndex((project) => project.slug === slug);
  const project = pages[index];
  if (!project) return undefined;
  const next = pages[(index + 1) % pages.length];

  const where = `${slug} (page.${locale}.ts)`;
  const { flow, credit, stack, gallery, review, cut, vault, curve } = check(
    factsSchema,
    source.page,
    `${slug} (page.ts)`,
  );
  if (!flow && !cut && !vault) throw new Error(`Project ${slug} (page.ts) needs a flow, a cut or a vault`);
  const {
    nodes,
    scenarios,
    credit: creditText,
    screens,
    review: reviewWords,
    cut: cutWords,
    vault: vaultWords,
    curve: curveWords,
    ...text
  } = check(textSchema, source.pageText?.[locale], where);

  const staged = (): Review | undefined => {
    if (!review) return undefined;
    if (!reviewWords) throw new Error(`Project ${where} has no text for its review`);
    const { categories, ...said } = reviewWords;
    return {
      ...review,
      code: review.code.map(({ line, defect }) => ({
        line,
        defect: defect && find(categories, defect, where),
      })),
      words: said,
      scenarios: (flow?.scenarios ?? []).map(({ id }) => {
        const { name, steps } = find(scenarios, id, where);
        const moments = find(review.moments, id, where);
        if (moments.length !== steps.length)
          throw new Error(`Project ${where} needs ${steps.length} moments in ${id}`);
        return { id, name, steps: steps.map((words, i) => ({ text: words, moment: moments[i] ?? {} })) };
      }),
    };
  };

  const razor = (): Cut | undefined => {
    if (!cut) return undefined;
    if (!cutWords) throw new Error(`Project ${where} has no text for its cut`);
    return { ...cut, words: cutWords };
  };

  const covered = (): Vault | undefined => {
    if (!vault) return undefined;
    if (!vaultWords) throw new Error(`Project ${where} has no text for its vault`);
    return { ...vault, words: vaultWords };
  };

  const lined = (): Curve | undefined => {
    if (!curve) return undefined;
    if (!curveWords) throw new Error(`Project ${where} has no text for its curve`);
    for (const { id } of curve.meals) find(curveWords.day.meals, id, where);
    for (const id of curve.pantry) find(curveWords.toys.ingredients, id, where);
    for (const { id } of curve.recipes) find(curveWords.toys.recipes, id, where);
    return { ...curve, words: curveWords };
  };

  const credited = () => {
    if (credit && !creditText) throw new Error(`Project ${where} has no text for its credit`);
    if (!credit && creditText) throw new Error(`Project ${slug} (page.ts) has no address for its credit`);
    return credit && creditText ? { address: credit, text: creditText } : undefined;
  };

  const known = new Set(flow?.nodes.map(({ id }) => id));
  return {
    ...text,
    review: staged(),
    cut: razor(),
    vault: covered(),
    curve: lined(),
    project,
    stack,
    flow: flow && {
      nodes: flow.nodes.map((node) => ({ ...node, name: find(nodes, node.id, where) })),
      scenarios: flow.scenarios.map(({ id, steps }) => {
        const words = find(scenarios, id, where);
        if (words.steps.length !== steps.length)
          throw new Error(
            `Project ${where} needs ${steps.length} steps in ${id}, and has ${words.steps.length}`,
          );
        return {
          id,
          name: words.name,
          steps: steps.map((step, i) => {
            for (const end of [step.from, step.to]) {
              if (!known.has(end))
                throw new Error(`Project ${slug} (page.ts) has a step with no node ${end}`);
            }
            return { ...step, text: words.steps[i] ?? '' };
          }),
        };
      }),
    },
    credit: credited(),
    gallery: buildScreens(where, gallery, screens, source.images),
    next: next && next.slug !== slug ? { slug: next.slug, title: next.title } : undefined,
  };
}
