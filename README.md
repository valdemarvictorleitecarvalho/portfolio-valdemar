# Portfolio of Valdemar Carvalho

A static site in three languages. It opens on a portrait written with characters, with my projects orbiting it as drawings. One rule organizes the page: **everything starts as a drawing and becomes real when you look at it.**

How it was decided: [specification](docs/specs/portfolio.md) and the one of [its scenes](docs/specs/scenes.md), [plan](docs/plans/portfolio.md), [design research](docs/design/research.md) and [decisions](docs/adr).

## Run it

Needs Node 24 and pnpm 10.

```bash
pnpm install
pnpm dev                      # while writing code
pnpm build && pnpm preview    # the finished site, at http://127.0.0.1:4173
```

| Command         | What it does                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------- |
| `pnpm check`    | Lint, types, unit tests, build, and a search for private data in the result                   |
| `pnpm verify`   | `pnpm check`, then only the browser tests that your change can break, in Chromium             |
| `pnpm test:e2e` | Browser tests, in Chromium and Firefox. Needs a build                                         |
| `pnpm measure`  | Lighthouse against the budgets of the specification. `--save` updates the numbers on the site |

## Change the photo

1. Replace `assets/source/portrait.png`: one person, a plain light wall, light from one side, at least 1200×1200.
2. If the name is different, change `source` in `src/config/portrait.ts`.
3. Run `pnpm portrait:build`.
4. If the lens does not rest on the eye, change `focus` in the same file.
5. Run `pnpm build && pnpm og:build` to update the image of shared links.

## Add a photo to "In the field"

1. Ask everyone in it. Then put the original in a folder outside git.
2. Describe it in `src/features/field/data/photos.ts`: the file, the crop, where I am, and the parts of a screen to hide.
3. Add its name to a place in `places.ts`, and its description and caption to `en.ts`, `pt-br.ts` and `es.ts`.
4. Run `pnpm photos:build <folder>`. It makes the sizes, writes the photo in characters and removes the location.

The distances come from the coordinates in `places.ts`. The map is written by `pnpm map:build`, from the outline of the states in `assets/source/brazil.geo.json`. It only has to run again if the size of the letters changes.

## Add a project

No component changes. Create `src/features/projects/data/<slug>/` with:

- `project.ts`: title, order, link to the code and the list of screens;
- `en.ts`, `pt-br.ts`, `es.ts`: the summary, and what each screen shows;
- the images, made by `pnpm screens:build <folder> <slug>`. Each screen comes from two pictures in that folder, with and without its text, both taken by `captureScreen` (`scripts/capture-screen.ts`). Use fictional data.

For a page of its own, add `page.ts` (technologies, the parts of the system and what goes through them) and `page.<language>.ts` (the story). A mistake in any of these files stops the build and names the field.

A project page is told plainly, with the drawing of its system. To tell one in its own way, write a story in `src/features/projects/components/stories/`: what it puts on each place of the page (see `story.ts`), and add it to `story-of.tsx`. The page itself does not change.

## Add a demonstration

The page of a project can show its app being used, by a pointer or by the visitor. The player does not change.

1. Go through a path of the app and photograph each state as `<slug>-<state>.png`. Write the place of what is pressed in `<slug>.json`. Use fictional data.
2. List the states in `src/features/demo/data/<slug>/path.ts`, and run `pnpm demo:build <folder> <slug>`.
3. In `src/features/demo/scenes/<slug>/`, write `score.ts` (when each thing happens, and where), and `view.tsx` (what moves).
4. Write the words in `src/features/demo/data/<language>.ts`, and add the project to `components/demo.tsx`.

`scenes.test.ts` checks that every place to press is in view when the demonstration waits for it. Why it works like this is in [ADR 0004](docs/adr/0004-show-the-apps-as-pictures-that-follow-one-clock.md).

## Add a language

1. Describe it in `src/config/locales.ts`, and give it a flag in `src/features/i18n/components/language-menu.tsx`.
2. Write its texts next to the others. TypeScript lists every file that is missing.
3. Add it to `enabledLocales`. Taking it out removes its pages, links and menu item.

## Change the resume

There is one PDF for each language in `public`, with the names listed in `src/config/site.ts`. Replace the file and build again. None of them can have the phone number.

## Publish

`vercel.json` has everything that Vercel needs. The address of the site comes from Vercel during the build, so there is nothing to configure when the domain changes.

Production waits for the CI. In the project on Vercel, under Settings, Build and Deployment, Deployment Checks, the check `CI passed` of GitHub is required, so a commit on `main` goes live only after every job passes.

## Structure

```
src/app        pages, header, footer and what connects the features
src/config     languages, portrait, owner and addresses
src/features   one folder per part of the site. They only talk through index.ts
src/shared     design tokens, and small pieces that any feature can use
scripts        what turns photos, screenshots, maps and commits into data, and the checks
```

## Credits

[Archivo](https://github.com/Omnibus-Type/Archivo) and [Martian Mono](https://github.com/evilmartians/mono) (OFL), [Phosphor Icons](https://phosphoricons.com) (MIT), [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT). The outline of Brazil comes from [IBGE](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3). Food photos in the TiaBete screens come from [Unsplash](https://unsplash.com).
