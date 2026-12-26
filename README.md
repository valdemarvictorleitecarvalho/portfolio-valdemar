<picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/cover-dark.svg"><img src=".github/assets/cover-light.svg" width="100%" alt="Valdemar Carvalho. Everything starts as a drawing and becomes real when you look at it."></picture>

<p align="center">
  <a href="https://valdemarcarvalho.vercel.app"><img src="https://img.shields.io/badge/Live_site-c4122f?style=for-the-badge&logo=vercel&logoColor=white" alt="Live site"></a>
  <a href="https://sonarcloud.io/summary/new_code?id=valdemarvictorleitecarvalho_portfolio-valdemar"><img src="https://img.shields.io/sonar/coverage/valdemarvictorleitecarvalho_portfolio-valdemar?server=https%3A%2F%2Fsonarcloud.io&style=for-the-badge" alt="Coverage of the logic code"></a>
  <a href="https://github.com/valdemarvictorleitecarvalho/portfolio-valdemar/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/valdemarvictorleitecarvalho/portfolio-valdemar/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-334252?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"> <img src="https://img.shields.io/badge/React-334252?style=for-the-badge&logo=react&logoColor=white" alt="React"> <img src="https://img.shields.io/badge/React_Router-334252?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router"> <img src="https://img.shields.io/badge/Vite-334252?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"> <img src="https://img.shields.io/badge/Tailwind_CSS-334252?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"> <img src="https://img.shields.io/badge/Vitest-334252?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest"> <img src="https://img.shields.io/badge/Playwright-334252?style=for-the-badge" alt="Playwright">
</p>

This is my portfolio, a static site in three languages (English, Portuguese and Spanish). It opens on a portrait written with characters, with my projects orbiting it as drawings, and one rule organizes every page: everything starts as a drawing and becomes real when you look at it.

## Screens

<table><tr><td width="50%" align="center" valign="top"><img src=".github/assets/screens/home.jpg" alt="The first screen"><br><sub>The first screen</sub></td><td width="50%" align="center" valign="top"><img src=".github/assets/screens/home-dark.jpg" alt="The same, in the dark theme"><br><sub>The same, in the dark theme</sub></td></tr><tr><td width="50%" align="center" valign="top"><img src=".github/assets/screens/work.jpg" alt="The projects"><br><sub>The projects</sub></td><td width="50%" align="center" valign="top"><img src=".github/assets/screens/project.jpg" alt="The page of a project"><br><sub>The page of a project</sub></td></tr><tr><td width="50%" align="center" valign="top"><img src=".github/assets/screens/how-i-work.jpg" alt="How I work"><br><sub>How I work</sub></td><td width="50%" align="center" valign="top"><img src=".github/assets/screens/experience.jpg" alt="Experience"><br><sub>Experience</sub></td></tr><tr><td width="50%" align="center" valign="top"><img src=".github/assets/screens/field.jpg" alt="In the field"><br><sub>In the field</sub></td><td width="50%" align="center" valign="top"><img src=".github/assets/screens/skills.jpg" alt="Skills map"><br><sub>Skills map</sub></td></tr><tr><td width="50%" align="center" valign="top"><img src=".github/assets/screens/about.jpg" alt="How the site was made"><br><sub>How the site was made</sub></td><td></td></tr></table>

On a phone everything is a single column.

<table><tr><td width="25%" align="center" valign="top"><img src=".github/assets/screens/m-home.jpg" alt="First screen on a phone"><br><sub>First screen</sub></td><td width="25%" align="center" valign="top"><img src=".github/assets/screens/m-project.jpg" alt="A project on a phone"><br><sub>A project</sub></td><td width="25%" align="center" valign="top"><img src=".github/assets/screens/m-how.jpg" alt="How I work on a phone"><br><sub>How I work</sub></td><td width="25%" align="center" valign="top"><img src=".github/assets/screens/m-skills.jpg" alt="Skills map on a phone"><br><sub>Skills map</sub></td></tr></table>

## How it works

<picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/architecture-dark.svg"><img src=".github/assets/architecture-light.svg" width="100%" alt="How the portfolio is built"></picture>

1. Scripts turn photos, app screenshots, the outline of Brazil and commits into data that the site can draw.
2. The build prerenders one static page for each address and language, so the text can be read without JavaScript.
3. The demonstrations of the projects are pictures of the real apps, running with invented data, that follow one clock.
4. Vercel only publishes a commit of `main` after every job of the CI passes.

## Decisions and trade-offs

| Decision                                                                                                  | Why                                                                   | What it costs                                                                 |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Prerender with React Router](docs/adr/0001-prerender-with-react-router.md)                               | Search engines and link previews read the HTML before any script runs | Anything that uses the window or the current time has to wait for the browser |
| [Draw the stage without animation libraries](docs/adr/0002-draw-the-stage-without-animation-libraries.md) | Less JavaScript, and the projects remain real links                   | The loop, the easing and the pause are my responsibility                      |
| [Serve each language without i18next](docs/adr/0003-serve-each-language-without-i18next.md)               | The language of a page is already known when it is built              | Plurals would have to be done by hand                                         |
| [Show the apps as pictures](docs/adr/0004-show-the-apps-as-pictures-that-follow-one-clock.md)             | It works without publishing private code or running a second app      | The text of the apps stays in the language of the capture                     |

The rest of the reasoning is in the [specification](docs/specs/portfolio.md), the [scenes](docs/specs/scenes.md), the [plan](docs/plans/portfolio.md) and the [design research](docs/design/research.md).

## Run it locally

You need Node 24 and pnpm 10.

```bash
git clone https://github.com/valdemarvictorleitecarvalho/portfolio-valdemar.git
cd portfolio-valdemar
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

## Maintaining the site

<details>
<summary><b>Change the photo</b></summary>

1. Replace `assets/source/portrait.png`: one person, a plain light wall, light from one side, at least 1200×1200.
2. If the name is different, change `source` in `src/config/portrait.ts`.
3. Run `pnpm portrait:build`.
4. If the lens does not rest on the eye, change `focus` in the same file.
5. Run `pnpm build && pnpm og:build` to update the image of shared links.

</details>

<details>
<summary><b>Add a photo to "In the field"</b></summary>

1. Ask everyone in it. Then put the original in a folder outside git.
2. Describe it in `src/features/field/data/photos.ts`: the file, the crop, where I am, and the parts of a screen to hide.
3. Add its name to a place in `places.ts`, and its description and caption to `en.ts`, `pt-br.ts` and `es.ts`.
4. Run `pnpm photos:build <folder>`. It makes the sizes, writes the photo in characters and removes the location.

The distances come from the coordinates in `places.ts`. The map is written by `pnpm map:build`, from the outline of the states in `assets/source/brazil.geo.json`. It only has to run again if the size of the letters changes.

</details>

<details>
<summary><b>Add a project</b></summary>

No component changes. Create `src/features/projects/data/<slug>/` with:

- `project.ts`: title, order, link to the code and the list of screens;
- `en.ts`, `pt-br.ts`, `es.ts`: the summary, and what each screen shows;
- the images, made by `pnpm screens:build <folder> <slug>`. Each screen comes from two pictures in that folder, with and without its text, both taken by `captureScreen` (`scripts/capture-screen.ts`). Use fictional data.

For a page of its own, add `page.ts` (technologies, the parts of the system and what goes through them) and `page.<language>.ts` (the story). A mistake in any of these files stops the build and names the field.

A project page is told plainly, with the drawing of its system. To tell one in its own way, write a story in `src/features/projects/components/stories/`: what it puts on each place of the page (see `story.ts`), and add it to `story-of.tsx`. The page itself does not change.

</details>

<details>
<summary><b>Add a demonstration</b></summary>

The page of a project can show its app being used, by a pointer or by the visitor. The player does not change.

1. Go through a path of the app and photograph each state as `<slug>-<state>.png`. Write the place of what is pressed in `<slug>.json`. Use fictional data.
2. List the states in `src/features/demo/data/<slug>/path.ts`, and run `pnpm demo:build <folder> <slug>`.
3. In `src/features/demo/scenes/<slug>/`, write `score.ts` (when each thing happens, and where), and `view.tsx` (what moves).
4. Write the words in `src/features/demo/data/<language>.ts`, and add the project to `components/demo.tsx`.

`scenes.test.ts` checks that every place to press is in view when the demonstration waits for it. Why it works like this is in [ADR 0004](docs/adr/0004-show-the-apps-as-pictures-that-follow-one-clock.md).

</details>

<details>
<summary><b>Add a language</b></summary>

1. Describe it in `src/config/locales.ts`, and give it a flag in `src/features/i18n/components/language-menu.tsx`.
2. Write its texts next to the others. TypeScript lists every file that is missing.
3. Add it to `enabledLocales`. Taking it out removes its pages, links and menu item.

</details>

<details>
<summary><b>Change the resume</b></summary>

There is one PDF for each language in `public`, with the names listed in `src/config/site.ts`. Replace the file and build again. None of them can have the phone number.

</details>

<details>
<summary><b>Publish</b></summary>

`vercel.json` has everything that Vercel needs. The address of the site comes from Vercel during the build, so there is nothing to configure when the domain changes.

Production waits for the CI. In the project on Vercel, under Settings, Build and Deployment, Deployment Checks, the check `CI passed` of GitHub is required, so a commit on `main` goes live only after every job passes.

</details>

<details>
<summary><b>Structure</b></summary>

```
src/app        pages, header, footer and what connects the features
src/config     languages, portrait, owner and addresses
src/features   one folder per part of the site. They only talk through index.ts
src/shared     design tokens, and small pieces that any feature can use
scripts        what turns photos, screenshots, maps and commits into data, and the checks
```

</details>

## How AI was used

This site also shows how I work with AI. I defined the problem, the architecture and the rules, and agents wrote most of the code within those limits (including this README and its images). Each slice started from a specification, went through tests in two browsers and performance budgets, and I reviewed the result, since I only accept what passes the tests and my review.

## Credits

[Archivo](https://github.com/Omnibus-Type/Archivo) and [Martian Mono](https://github.com/evilmartians/mono) (OFL), [Phosphor Icons](https://phosphoricons.com) (MIT), [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT). The outline of Brazil comes from [IBGE](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3). Food photos in the TiaBete screens come from [Unsplash](https://unsplash.com) and [Pexels](https://www.pexels.com).

---

<p align="center"><sub>Built by <a href="https://valdemarcarvalho.vercel.app">Valdemar Carvalho</a></sub></p>
