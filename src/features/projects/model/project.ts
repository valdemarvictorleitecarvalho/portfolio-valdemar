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
  /** Screens in order of importance, with the size of the largest image. The first one represents the project. */
  screens: z.array(size.extend({ name: z.string().min(1) })).min(1),
  /** Architecture, for the page of the project. */
  diagram: diagram.optional(),
});

const textSchema = z.strictObject({
  summary: z.string().min(1),
  /** What each screen shows, for whoever cannot see it. */
  screens: z.record(z.string(), z.string().min(1)),
});

/** What a project is in every language. Written in `data/<slug>/project.ts`. */
export type ProjectFacts = z.input<typeof factsSchema>;

/** What a project says in one language. Written in `data/<slug>/<locale>.ts`. */
export type ProjectText = z.input<typeof textSchema>;

/** Architecture of a project as shapes, so it can be drawn in any theme. */
export type ProjectDiagram = z.output<typeof diagram>;

/** A screen of a project, with the drawings it comes from. All of them are made by `pnpm screens:build`. */
export type ProjectScreen = {
  name: string;
  alt: string;
  width: number;
  height: number;
  /** Image of medium size, for browsers that ignore `srcSet`. */
  src: string;
  srcSet: string;
  /** Fine lines, for when the screen is large. */
  drawing: string;
  /** Bold lines in a small image, for the orbit. */
  sketch: string;
};

/** A project ready to be shown in one language. */
export type Project = {
  slug: string;
  title: string;
  order: number;
  code?: string;
  sampleData: boolean;
  summary: string;
  screens: ProjectScreen[];
  diagram?: ProjectDiagram;
};

/** Files found in the folder of one project, before validation. */
export type ProjectSource = {
  facts: unknown;
  text: Partial<Record<Locale, unknown>>;
  /** Address of each image by file name, such as `home.480.avif`. */
  images: Record<string, string>;
};

function check<T>(schema: z.ZodType<T>, value: unknown, where: string): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw new Error(`Project ${where} is not valid:\n${z.prettifyError(result.error)}`);
}

/** Joins the files of one screen, or says which one is missing. */
function buildScreen(slug: string, name: string, images: ProjectSource['images']) {
  const imageOf = (suffix: string) => {
    const address = images[`${name}.${suffix}`];
    if (!address) throw new Error(`Project ${slug} has no ${name}.${suffix}. Run pnpm screens:build.`);
    return address;
  };
  const sizes = Object.keys(images)
    .map((file) => file.match(/^(.+)\.(\d+)\.avif$/))
    .filter((match) => match?.[1] === name)
    .map((match) => Number(match?.[2]))
    .sort((a, b) => a - b);
  const middle = sizes[Math.floor(sizes.length / 2)];
  return {
    src: imageOf(`${middle ?? 'screen'}.avif`),
    srcSet: sizes.map((width) => `${imageOf(`${width}.avif`)} ${width}w`).join(', '),
    drawing: imageOf('drawing.webp'),
    sketch: imageOf('sketch.webp'),
  };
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
      return {
        ...facts,
        slug,
        summary: text.summary,
        screens: facts.screens.map((screen) => {
          const alt = text.screens[screen.name];
          if (!alt)
            throw new Error(`Project ${slug} (${locale}.ts) does not describe the screen ${screen.name}`);
          return { ...screen, alt, ...buildScreen(slug, screen.name, source.images) };
        }),
      };
    })
    .sort((a, b) => a.order - b.order);
}
