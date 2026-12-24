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

const factsSchema = z.strictObject({
  review: reviewFacts.optional(),
  /** Screens that only the page shows, after the ones of the home. */
  gallery: z.array(screenFacts).default([]),
  /** Technologies, in the order they matter. */
  stack: z.array(words).min(1),
  /** Someone else's work inside the project, with a public address. */
  credit: z.url().optional(),
  flow: z.strictObject({
    nodes: z.array(
      z.strictObject({
        id: words,
        at: z.tuple([z.number().int().min(0).max(2), z.number().int().min(0)]),
        core: z.boolean().optional(),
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
  }),
});

const textSchema = z.strictObject({
  review: reviewText.optional(),
  role: words,
  period: words,
  problem: words,
  how: words,
  /** Name of each part of the system. */
  nodes: z.record(z.string(), words),
  /** Name of each scenario, and what happens at each of its steps. */
  scenarios: z.record(z.string(), z.strictObject({ name: words, steps: z.array(words) })),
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

/** The page of a project in one language. */
export type ProjectPage = {
  review?: Review;
  project: Project;
  role: string;
  period: string;
  problem: string;
  how: string;
  stack: string[];
  flow: {
    nodes: { id: string; name: string; at: [number, number]; core?: boolean }[];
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
  const { flow, credit, stack, gallery, review } = check(factsSchema, source.page, `${slug} (page.ts)`);
  const {
    nodes,
    scenarios,
    credit: creditText,
    screens,
    review: reviewWords,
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
      scenarios: flow.scenarios.map(({ id }) => {
        const { name, steps } = find(scenarios, id, where);
        const moments = find(review.moments, id, where);
        if (moments.length !== steps.length)
          throw new Error(`Project ${where} needs ${steps.length} moments in ${id}`);
        return { id, name, steps: steps.map((words, i) => ({ text: words, moment: moments[i] ?? {} })) };
      }),
    };
  };

  const known = new Set(flow.nodes.map(({ id }) => id));
  return {
    ...text,
    review: staged(),
    project,
    stack,
    flow: {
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
    credit: credit && creditText ? { address: credit, text: creditText } : undefined,
    gallery: buildScreens(where, gallery, screens, source.images),
    next: next && next.slug !== slug ? { slug: next.slug, title: next.title } : undefined,
  };
}
