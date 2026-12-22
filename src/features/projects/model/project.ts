import { z } from 'zod';
import type { Locale } from '@/config/locales';

const size = z.strictObject({ width: z.number().int().positive(), height: z.number().int().positive() });

const diagram = size.extend({
  /** SVG paths of visible connections, drawn as solid lines. */
  solid: z.array(z.string()).default([]),
  /** SVG paths of connections in the background, drawn as dashed lines. */
  dashed: z.array(z.string()).default([]),
  /** SVG paths of the part that matters most, in redline once the diagram is built. */
  accent: z.array(z.string()).default([]),
  /** Named parts. Names are product or technical terms, so they are the same in every language. */
  nodes: z.array(
    size.extend({
      label: z.string().min(1),
      x: z.number(),
      y: z.number(),
      round: z.boolean().optional(),
      /** Only the name, for a part that already has a shape in the paths. */
      bare: z.boolean().optional(),
    }),
  ),
});

const factsSchema = z.strictObject({
  title: z.string().min(1),
  order: z.number(),
  /** Public repository, when there is one. */
  code: z.url().optional(),
  /** Whether the screens show invented data. The page says so next to them. */
  sampleData: z.boolean(),
  screen: size,
  /** Size of a second screen. A project has this or a diagram. */
  detail: size.optional(),
  diagram: diagram.optional(),
});

const textSchema = z.strictObject({ summary: z.string().min(1), screenAlt: z.string().min(1) });

const assetsSchema = z.object({
  screen: z.string(),
  screenDrawing: z.string(),
  detail: z.string().optional(),
  detailDrawing: z.string().optional(),
});

/** What a project is in every language. Written in `data/<slug>/project.ts`. */
export type ProjectFacts = z.input<typeof factsSchema>;

/** What a project says in one language. Written in `data/<slug>/<locale>.ts`. */
export type ProjectText = z.input<typeof textSchema>;

/** Architecture of a project as shapes, so it can be drawn in any theme. */
export type ProjectDiagram = z.output<typeof diagram>;

/** A screen and the line drawing it comes from. */
export type ProjectScreen = { src: string; drawing: string; width: number; height: number };

/** A project ready to be shown in one language. */
export type Project = {
  slug: string;
  title: string;
  order: number;
  code?: string;
  sampleData: boolean;
  summary: string;
  screen: ProjectScreen & { alt: string };
  detail?: ProjectScreen;
  diagram?: ProjectDiagram;
};

/** Files found in the folder of one project, before validation. */
export type ProjectSource = {
  facts: unknown;
  text: Partial<Record<Locale, unknown>>;
  assets: { [name in keyof z.input<typeof assetsSchema>]?: string };
};

function check<T>(schema: z.ZodType<T>, value: unknown, where: string): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw new Error(`Project ${where} is not valid:\n${z.prettifyError(result.error)}`);
}

/**
 * Validates the content of every project and joins it for one language.
 * It runs while the site is built, so a mistake stops the build and never reaches a visitor.
 */
export function buildProjects(locale: Locale, sources: Record<string, ProjectSource>): Project[] {
  return Object.entries(sources)
    .map(([slug, source]): Project => {
      const facts = check(factsSchema, source.facts, `${slug} (project.ts)`);
      const text = check(textSchema, source.text[locale], `${slug} (${locale}.ts)`);
      const assets = check(assetsSchema, source.assets, `${slug} (images)`);
      const { screen, detail, ...rest } = facts;
      return {
        ...rest,
        slug,
        summary: text.summary,
        screen: { ...screen, src: assets.screen, drawing: assets.screenDrawing, alt: text.screenAlt },
        ...(detail && {
          detail: { ...detail, src: assets.detail ?? '', drawing: assets.detailDrawing ?? '' },
        }),
      };
    })
    .sort((a, b) => a.order - b.order);
}
