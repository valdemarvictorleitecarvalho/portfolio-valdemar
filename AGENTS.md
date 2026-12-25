# AGENTS.md

Portfolio of Valdemar Carvalho. Read `docs/specs/portfolio.md` first: it holds the goal, requirements and budgets. If `PROMPT.md` exists (local only, not in git), it adds the stack and the phases. When they disagree, the spec wins.

## Rules

- Work only inside this folder. Other `~/UFCG` folders are read-only sources for project content.
- Do not code before the grilling (Phase 0) and the approved plan (Phase 2) exist in `docs/specs/` and `docs/plans/`.
- Feature-first: `src/features/<name>/{components,hooks,model,data}`, shared in `src/shared`, wiring in `src/app`. Features talk through their `index.ts` only (and `index.server.ts`, for what the build reads).
- `src/shared` and `src/config` know no feature, and a feature knows no page. Biome and `src/features/boundaries.test.ts` check it. `model/` does not use React, although the drawing models may use the DOM. Hooks live in `hooks/`.
- TSDoc on exported symbols (explain why, not what). English for code, comments and commits; Conventional Commits.
- Use design tokens only (4px base). No magic numbers, no new colours outside `tokens.css`.
- Animate `transform` and `opacity` only; honour `prefers-reduced-motion`. `clip-path` is allowed for the lens, the pen line and the theme change.
- Project screens come from `pnpm screens:build <folder>`, with fictional data only. Take them with `captureScreen` (`scripts/capture-screen.ts`), which makes a second picture without the text. The drawing needs both. Never edit the images by hand.
- The map comes from `pnpm map:build`. Never edit `map.generated.ts` by hand.
- No mould: no box around content, no pill, no dark button, no arrow after a link, no columns of equal text, no phrase that only balances two halves. A control is a word underlined in red. See `docs/specs/scenes.md`.
- The states of the demonstrations come from `pnpm demo:build <folder>`, with fictional data only. On their stage everything is a function of the time: no timers, no CSS transitions, no state in React for what moves.
- Photos of people come from `pnpm photos:build <folder>`, only with their consent and without names. What is private on a photographed screen is hidden there. The originals stay out of git.
- TiaBete was a semi-finalist in Campus Mobile (102 of 447 projects), never a finalist. The startup Tia Bete is not his.
- Numbers on the page about the site come from `pnpm measure --save`. Never write them by hand. After changing the first screen, run `pnpm og:build`.
- Whatever depends on today's date is counted in the browser (see `use-today.ts`). The build date is only what shows before that.
- Links inside a page use the router `Link`. A plain `#hash` link breaks the scroll position in Firefox.
- Icons come from Phosphor (`light` and `regular`), flags from `country-flag-icons`. No emoji.
- `docs/private/prototype` shows the approved feel. Rebuild it properly; do not port its code.
- Never invent facts, numbers or metrics. Source: `assets/source/resume.pdf`, project READMEs and code. Missing info becomes a question.
- VTEX work: features, screenshots, redrawn architecture, decisions and trade-offs may be shown. Never publish source code, secrets, internal URLs, user data, or colleagues' names without their consent.
- This repository is public. `PROMPT.md`, `assets/source/resume.pdf` (it has a phone number) and `docs/private/` stay out of git.
- Verify in layers, and do not run the whole browser suite on your machine (12 to 14 minutes):
  1. While working, only the tests of what you are changing: `pnpm vitest run <name>`, `pnpm exec playwright test <spec> --project=chromium`.
  2. Before saying "done", `pnpm verify` once: `pnpm check` (typecheck, lint, test, build) and the browser tests that the change can break. Show the output.
  3. The CI runs every test in both browsers. After a push, look at the run: the work is only proven when it passes.
- `pnpm test:e2e` whole, on your machine, only when the CI failed and the narrower run cannot show why.
- A new feature or spec goes into the map in `scripts/affected.ts`. A test fails until it does.
- Portrait image is swapped via `src/config/portrait.ts` + `pnpm portrait:build`. Keep that single entry point.

## Skills

Installed in `.agents/skills` (symlinked in `.claude/skills`). Prefer them over ad-hoc approaches. The folders are not in git; third-party skills are pinned in `skills-lock.json`, and the workflow ones (`spec`, `plano`, `tdd`, `handoff`...) are personal and local. Update with `npx skills update`.
