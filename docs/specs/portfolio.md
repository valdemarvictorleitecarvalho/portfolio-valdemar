# Portfolio v1

Status: agreed 2026-12-22, revised the same day after the interactive prototype was approved. Values live in `docs/design/research.md`. Next: `docs/plans/portfolio.md`.

Since 2026-12-24, the "How I work" part and CA18 are replaced by `how-i-work.md`.

Also since 2026-12-24, for the theme (R2) and the language (R10): the first visit follows the browser, a manual choice wins, and choosing what the browser already asks for forgets the choice. Whatever depends on today's date is counted in the browser, so the site never needs a new build to stay current.

## Context

Valdemar Carvalho needs a portfolio that recruiters and engineering leaders outside Brazil can judge quickly. The resume already targets remote roles (UTC-3), but it cannot show how he designs, builds and leads.

## Goal

A fast, memorable, static site that opens with "Software Engineer" and backs it with sourced evidence. Its signature is an interactive ASCII portrait with the projects in orbit. One rule organises the page: everything starts as a drawing and becomes real when you look at it.

## Out of scope for v1

- WebGL and Three.js. The orbit uses CSS perspective.
- A writing or RFC section, a contact form, a custom domain.
- Full pages for OckhamLink and Data Portal (home cards only). Added after v1, on 2026-12-23: see `project-demos.md`.
- AtalJudge and Curativapp. VTEX source code snippets.

## Requirements

- **R1 Positioning.** The hero leads with "Software Engineer". Leadership and agentic work appear as evidence, not as the title.
- **R2 Visual direction.** Light theme is designed first: technical drawing, cool paper, dark ink, diagram lines. One accent, redline red. Dark theme is complete, with its own portrait treatment. The default follows `prefers-color-scheme`, and the choice persists.
- **R3 Home.** Stage (hero and selected work), how I work, experience, skills map, closing scene with contact, footer. The page opens on the drawing and closes on the same scene fully built. dk-pr-auto-fix appears in "how I work" as work in progress. The DevOps e-commerce project is a short note that credits the team.
- **R4 Selected work.** VSentinel, OckhamLink, Data Portal, TiaBete, in this order. Two to four screens of each orbit the portrait as line drawings, behind and in front of the head. Dragging spins the orbit. Choosing any screen goes straight to its own project, without passing over the others. On scroll each project leaves the orbit and a red pen line turns its drawings into the real screens, with no scroll snapping. On stage, choosing a smaller screen gives it the large place. Architecture diagrams belong to the project pages. VSentinel and TiaBete have pages at `/work/:slug`. OckhamLink links to its repository.
- **R5 Project content.** Typed files, one per project and locale, validated at build time. Adding a project touches no component.
- **R6 Truthfulness.** Every claim traces to the resume, a README or code. TiaBete features must exist in the code or the resume. The TiaBete chatbot API is credited to its author.
- **R7 VTEX content.** Features, screenshots, redrawn architecture, decisions and trade-offs are allowed. Secrets, internal URLs, user data and colleagues' names without consent are not.
- **R8 Build note.** One sentence lettered along the orbit gives the commit, the build date and the local time in Campina Grande, and the test count once CI provides it. No boxes or badges. The footer repeats the commit. The 98% coverage figure appears only next to VSentinel, whose page may name the AI review tools it integrates (CodeRabbit, Copilot, Qodo, Gemini, Greptile and Cursor Bugbot, confirmed in its adapters).
- **R9 Portrait.** Behaves as described in "Portrait behaviour" below. Swapping the photo takes one config file and `pnpm portrait:build`.
- **R10 Languages.** `/` in American English, `/pt-br/`, `/es/`, on every page. Flags US, BR and ES, always with the language name. A first visit to `/` follows the browser language or the saved choice; a direct link keeps its own language. A missing key fails the build.
- **R11 Languages can be switched off.** A language that is described but not enabled gets no page, link or menu item. Spanish is live from the start, so that the reviewer can read it on the site.
- **R12 Prerendering.** Each page and locale ships as HTML with its own title, meta, Open Graph and `hreflang`. There is a sitemap, and the picture of shared links is made from the site.
- **R13 Contact.** Email (assembled in the browser, with a copy button), LinkedIn, GitHub and a resume PDF without the phone number.
- **R14 Other pages.** 404 and `/about-this-site`, plus a `⌘K` palette with a small `/autofix` easter egg.
- **R15 Budgets.** Section "Budgets" below. Only `transform` and `opacity` animate, plus `clip-path` for the lens, the pen line and the theme change. `prefers-reduced-motion` is honoured. A button stops what moves by itself, and the choice is remembered.
- **R16 Delivery.** Public repository, GitHub Actions, Vercel. The site URL lives in one config value.

### Portrait behaviour

Canvas, precomputed at build time. It assembles from noise on load. A lens with a redline edge follows the pointer and shows a finer ASCII grid over the face, the real screen over a drawing, and solid letters over the name. Over a finished screen it magnifies. At rest the lens sits over one eye; on touch, a tap moves it. Clicking the face retypes it with real commit messages from public repositories, and a second click brings the ASCII back.

Reduced motion gets a static, complete portrait and the projects as a plain list. The loop pauses off-screen or in a hidden tab. The canvas has a text alternative, and name and role stay in the DOM.

### Budgets

Lighthouse mobile: performance ≥ 95, accessibility 100, best practices and SEO ≥ 95. LCP < 2.0 s, CLS < 0.05, INP < 200 ms. Initial JS on home ≤ 150 KB gzip. Coverage of logic code ≥ 80%. Zero serious axe violations.

## Acceptance criteria

- **CA1 (R1, R12)** Given JavaScript is off, when `/` opens, then the name, "Software Engineer" and the selected work are readable.
- **CA2 (R2)** Given a saved theme, when the page reloads, then it renders in that theme with no flash.
- **CA3 (R5)** Given a new valid content file, when the site builds, then its card and page exist with no component change. Given an invalid file, then the build fails and names the field.
- **CA4 (R9)** Given a different source image, when `pnpm portrait:build` runs, then the hero shows it with no other edit.
- **CA5 (R9, R15)** Given reduced motion, when the hero loads, then the portrait is static and complete, the orbit does not turn, and the projects are a plain list.
- **CA6 (R10)** Given a Portuguese browser and no saved choice, when `/` opens, then the visitor lands on `/pt-br/`. Given a direct link to `/es/`, then it stays in Spanish.
- **CA7 (R10)** Given a key missing in one locale, when the site builds, then the build fails.
- **CA8 (R11)** Given a language is not enabled, when the site builds, then no page, menu item or `hreflang` exists for it.
- **CA9 (R13)** Given the built output, when it is searched, then the phone number and the plain email address are absent from HTML and JS.
- **CA10 (R4, R14)** Given only a keyboard, when a visitor uses the header, palette and project pages, then everything is reachable with visible focus.
- **CA11 (R8)** Given a CI build, when the build note and footer render, then they match that build's commit and date.
- **CA12 (R15)** Given the production build, when `pnpm measure` runs, here or in CI, then every budget passes and the report is kept.
- **CA13 (R4)** Given only a keyboard, when a visitor tabs through the stage, then each project gets focus in order, the lens moves to it, and Enter goes to it.
- **CA14 (R9)** Given the stage is off-screen or the tab is hidden, when a second passes, then no frame is drawn.
- **CA15 (R7)** Given a screenshot in the build, when it is reviewed, then its data is fictional and a caption says so. Real names of integrated tools may appear.
- **CA16 (R4)** Given any screen in the orbit, when it is pressed in Chrome or Firefox, even right after a throw, then its own project opens.
- **CA17 (R4)** Given a finished screen, when it is on stage, then its image has at least as many pixels as it is shown with, and no drawing appears over it.
- **CA18 (R6)** Given the test on the page, when the unit tests run, then the code shown and the code that runs behave the same.
- **CA19 (R15)** Given the orbit is turning, when the visitor stops it, then nothing moves by itself, also after a reload.
- **CA20 (R4)** Given a sheet is about to cover the introduction or the contact, when it gets close, then it fades before the text.
- **CA21 (R4)** Given a text of any size or weight in a screen, when its drawing is made, then each letter is drawn once, solid, with no outline over it.

## Edge cases

- Portrait source missing, not square, or with a shadow on the wall (the current photo has one, left of the head).
- Unknown project slug or locale: the 404 page, in the closest language.
- Clipboard blocked: the email stays selectable.
- Browser storage unavailable: theme and language still work for the visit.
- Long Portuguese and Spanish strings in the header, cards and diagram.

## Test plan

- Vitest and Testing Library: content schema, locale resolution, portrait conversion, theme, plus one smoke test per feature.
- Playwright with axe: CA1, CA2, CA5, CA6, CA10, CA13 and CA14, in both themes and every enabled locale.
- Build checks: CA3, CA7, CA8, CA9 and CA11. `pnpm measure`: CA12. Manual review: CA15.
- `pnpm check` runs typecheck, lint, test and build.

## Risks and open questions

- **Q1** Is there a live URL for TiaBete? None was found. OckhamLink's site is offline (403).
- **Q2** Who reviews the Spanish?
- **Q3** Resume PDF without the phone number: to be exported by Valdemar.
- **Q4** New photo before promotion: side light, plain wall, at least 1200×1200.
- **Q5** Answered: the backend of VSentinel has `application/ports` and `infrastructure/adapters`, so the site says hexagonal.
- **Q6** Data Portal's 1,109 users: keep the resume's wording and confirm what the number counts.
- **Q7** What would Valdemar change in VSentinel and in TiaBete? The pages can have a part for it.
- **Q8** The resume says that TiaBete calculates insulin doses. The public code stores the ratio and the doses, but no calculation was found. The page only says what the code does.
- **Risk** The stage was measured on an emulated phone only. A real phone may need a lighter version.
- **Risk** Two VTEX flagships have no public code, so their pages depend on clear reasoning and safe screenshots.
