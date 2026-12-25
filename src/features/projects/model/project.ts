import { z } from 'zod';
import type { Locale } from '@/config/locales';

/** Size of an image or of a screen, in pixels. */
export const size = z.strictObject({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

/** Name and size of a screen. The files come from `pnpm screens:build`. */
export const screenFacts = size.extend({ name: z.string().min(1) });

const factsSchema = z.strictObject({
  title: z.string().min(1),
  order: z.number(),
  /** Public repository, when there is one. */
  code: z.url().optional(),
  /** Whether the screens show invented data. The page says so next to them. */
  sampleData: z.boolean(),
  /** Screens in order of importance, with the size of the largest image. The first one represents the project. */
  screens: z.array(screenFacts).min(1),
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

/** A screen of a project, with the drawings it comes from. All of them are made by `pnpm screens:build`. */
export type ProjectScreen = {
  name: string;
  alt: string;
  width: number;
  height: number;
  /** Image of medium size, for browsers that ignore `srcSet`. */
  src: string;
  srcSet: string;
  /** `srcSet` with the widths that are made only for the cover of the page. */
  coverSrcSet: string;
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
  /** Whether it has a page of its own, which is when its folder has a `page.ts`. */
  hasPage: boolean;
};

/** Files found in the folder of one project, before validation. */
export type ProjectSource = {
  facts: unknown;
  text: Partial<Record<Locale, unknown>>;
  /** Content of the page of the project, when it has one. */
  page?: unknown;
  pageText?: Partial<Record<Locale, unknown>>;
  /** Address of each image by file name, such as `home.480.avif`. */
  images: Record<string, string>;
};

/** Validates a file, or stops the build with the name of the file and of the field. */
export function check<T>(schema: z.ZodType<T>, value: unknown, where: string): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw new Error(`Project ${where} is not valid:\n${z.prettifyError(result.error)}`);
}

/** Joins the files of one screen, or says which one is missing. */
function imagesOf(slug: string, name: string, images: ProjectSource['images']) {
  const imageOf = (suffix: string) => {
    const address = images[`${name}.${suffix}`];
    if (!address) throw new Error(`Project ${slug} has no ${name}.${suffix}. Run pnpm screens:build.`);
    return address;
  };
  const widthsOf = (kind: string) =>
    Object.keys(images)
      .map((file) => /^(.+)\.(\d+)\.avif$/.exec(file))
      .filter((match) => match?.[1] === kind)
      .map((match) => Number(match?.[2]));
  const listOf = (files: [width: number, suffix: string][]) =>
    files
      .toSorted(([a], [b]) => a - b)
      .map(([width, suffix]) => `${imageOf(suffix)} ${width}w`)
      .join(', ');
  const sizes = widthsOf(name).sort((a, b) => a - b);
  const own = sizes.map((width): [number, string] => [width, `${width}.avif`]);
  const cover = widthsOf(`${name}.cover`).map((width): [number, string] => [width, `cover.${width}.avif`]);
  const middle = sizes[Math.floor(sizes.length / 2)];
  return {
    src: imageOf(`${middle ?? 'screen'}.avif`),
    srcSet: listOf([...own]),
    coverSrcSet: listOf([...own, ...cover]),
    drawing: imageOf('drawing.webp'),
    sketch: imageOf('sketch.webp'),
  };
}

/** A list of screens with their images and descriptions. */
export function buildScreens(
  slug: string,
  screens: readonly z.output<typeof screenFacts>[],
  descriptions: Record<string, string>,
  images: ProjectSource['images'],
): ProjectScreen[] {
  return screens.map((screen) => {
    const alt = descriptions[screen.name];
    if (!alt) throw new Error(`Project ${slug} does not describe the screen ${screen.name}`);
    return { ...screen, alt, ...imagesOf(slug, screen.name, images) };
  });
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
        screens: buildScreens(`${slug} (${locale}.ts)`, facts.screens, text.screens, source.images),
        hasPage: source.page !== undefined,
      };
    })
    .sort((a, b) => a.order - b.order);
}
