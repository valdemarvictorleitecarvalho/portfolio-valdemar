# Plan: Portfolio v1 (spec: docs/specs/portfolio.md)

Approved by Valdemar on 2026-12-22, with every slice delegated. Each slice ends with a green `pnpm check` and one commit. Values come from `docs/design/research.md`.

- [x] F1: Walking skeleton. The home is prerendered and readable without JavaScript, with tokens, fonts, `pnpm check` and CI
      Covers: R1, R12, R16 / CA1 (name and role)        Test: `pnpm check && pnpm test:e2e`
      Likely files: `src/app/*`, `src/shared/design/tokens.css`, `react-router.config.ts`, `.github/workflows/ci.yml`
      Track: delegated
- [x] F2: Light and dark themes, saved and with no flash on load
      Covers: R2 / CA2        Test: `pnpm test theme && pnpm test:e2e theme`
      Likely files: `src/features/theme/*`, `src/app/root.tsx`
      Track: delegated
- [x] F3: One URL per language, a menu with flags, and a build that fails on a missing key
      Covers: R10, R11 / CA6, CA7, CA8        Test: `pnpm test i18n && pnpm test:e2e language`
      Likely files: `src/features/i18n/*`, `src/config/site.ts`, `react-router.config.ts`
      Track: delegated
- [x] F4: Project content, validated at build time and shown on the home as a plain list
      Covers: R4, R5, R6, R7 / CA1, CA3, CA15        Test: `pnpm test projects`
      Likely files: `src/features/projects/{model,data,components}/*`, `src/assets/projects/*`
      Track: delegated
- [x] F5: `pnpm portrait:build` and the static portrait in both themes
      Covers: R9 / CA4, CA5        Test: `pnpm test portrait`
      Likely files: `scripts/generate-ascii.ts`, `src/config/portrait.ts`, `src/features/hero/*`
      Track: delegated
- [x] F6: The portrait comes alive: assembly, lens, and the face retyped with commits
      Covers: R9, R15 / CA5, CA14        Test: `pnpm test hero && pnpm test:e2e portrait`
      Likely files: `src/features/hero/{model,hooks,components}/*`, `scripts/collect-commits.ts`
      Track: delegated
- [x] F7: The orbit: dragging, depth, the lens over projects, and keyboard focus
      Covers: R4 / CA13        Test: `pnpm test orbit && pnpm test:e2e orbit`
      Likely files: `src/features/stage/{model,hooks,components}/*`
      Track: delegated
- [x] F8: Scroll takes each project out of the orbit and turns its drawing into the screen
      Covers: R3, R4 / CA5        Test: `pnpm test scene && pnpm test:e2e scroll`
      Likely files: `src/features/stage/model/scene.ts`, `scripts/generate-drawings.ts`
      Track: delegated
- [x] F9: The build note along the orbit, and the footer
      Covers: R8 / CA11        Test: `pnpm test build-info`
      Likely files: `src/features/build-info/*`, `vite.config.ts`
      Track: delegated
- [x] F10: How I work, experience and skills map
      Covers: R3, R6        Test: `pnpm test practice experience skills && pnpm test:e2e sections`
      Likely files: `src/features/{practice,experience,skills}/*`
      Track: delegated. Valdemar reviews the copy
- [x] F11: Closing scene with contact and the resume
      Covers: R3, R13 / CA9        Test: `pnpm test contact && pnpm check:output`
      Likely files: `src/features/contact/*`, `scripts/check-output.ts`, `public/*.pdf`
      Track: delegated. The link to the resume appears once the PDF is in `public`
- [x] F12: Project pages for VSentinel and TiaBete
      Covers: R4, R5 / CA3, CA10        Test: `pnpm test:e2e work`
      Likely files: `src/app/routes/work.tsx`, `src/features/projects/components/case/*`
      Track: delegated. Valdemar reviews the copy
- [x] F13: `⌘K` palette with the `/autofix` easter egg
      Covers: R14 / CA10        Test: `pnpm test palette && pnpm test:e2e palette`
      Likely files: `src/features/palette/*`
      Track: delegated
- [x] F14: 404 and `/about-this-site`
      Covers: R14        Test: `pnpm test:e2e pages`
      Likely files: `src/app/routes/{not-found,about}.tsx`
      Track: delegated
- [x] F15: Search and sharing: portrait image, `hreflang`, sitemap, structured data
      Covers: R12 / CA8        Test: `pnpm check:output`
      Likely files: `scripts/generate-og.ts`, `src/shared/seo/*`
      Track: delegated
- [ ] F16: Launch: budgets, accessibility, a real phone, README
      Covers: R11, R15, R16 / CA10, CA12        Test: `pnpm measure && pnpm test:e2e`
      Likely files: `scripts/measure.ts`, `README.md`
      Track: delegated. Budgets, accessibility and README are done. It still needs the first publication,
      a real phone, the Spanish review and the new photo

## Decisions made along the way

- Every slice is delegated. Valdemar wants to see it finished first and study it later.
- React Router prerenders the pages: [ADR 0001](../adr/0001-prerender-with-react-router.md).
- No Motion, Lenis or WebGL in v1: [ADR 0002](../adr/0002-draw-the-stage-without-animation-libraries.md).
- VSentinel's screen keeps the real tool names, since the integrations are real. Its numbers are mock data, so the screen carries a "sample data" caption.
- Data Portal screens come from a patched temporary copy running on its own mocks. The original repository was not changed.
- F1: the framework alone takes 112 KB of the 150 KB (gzip) allowed on first load. The stage code has to stay small or load after the first paint.
- F3: i18next measured 20.5 KB, so the messages come in the prerendered HTML instead: [ADR 0003](../adr/0003-serve-each-language-without-i18next.md).
- F4: OckhamLink's public site answers 403, so its card links to the code only.
- F6: inviting the visitor to click the face is a real button, so it also works with the keyboard.
- F7: sheets used to flip 83 degrees at the sides of the orbit in the prototype. They now swing continuously, and a test guards it.
- F8: on a finished screen the lens works backwards and shows the drawing.
- F9: the test count is not in the build note yet. It needs CI to pass it to the build (F16).
- F9: end-to-end tests run 3 browsers at a time. With 7, software drawing starves and tests fail at random.
- Feedback after F9, all applied:
  - The orbit shows twelve real screens instead of diagrams. Diagrams stay in the content, for the project pages (F12).
  - Pressing a screen could open another project. There were three causes: in Firefox the router restored an old scroll position over a plain hash link, the orbit kept gliding under the pointer, and half of the sheets were not links. Links now belong to the router, a sheet under the pointer stops the orbit, and a jump becomes a direct flight.
  - The lens drew over finished screens, which looked like two texts. It now magnifies them.
  - Screens are 2560 pixels wide in AVIF, and each sheet is painted at the size it is shown.
  - The language menu asked for data the build had not written. A test now reads the page after each change of language.
  - Spanish is live, so that it can be reviewed on the site.
- End-to-end tests of links, scrolling and languages also run in Firefox. Chrome alone hid the worst of these bugs.
- F10: "How I work" is one change that leaves the main branch and comes back. The test on the page really runs, and a unit test checks that the code shown is the code that runs.
- F10: the timeline is to scale, and the red line is a native range input. In the skills map each project is a line with its own dash pattern, so no new colours were needed.
- F11: the closing scene reuses the parts of the stage and only prepares itself when the visitor is one screen away. A sheet fades before it covers a text, there and on the first screen.
- F11: `pnpm check:output` looks for the plain email address, for phone numbers and for the JavaScript budget in the finished files.
- F12: the diagrams became systems to follow step by step, with a scenario where something fails. The old static diagrams were removed.
- F12: pages have no "what I would change" yet. That is an opinion, so it has to come from Valdemar.
- F12: ideas for later are in `docs/design/project-page-motion-backlog.md`.
- F14: unknown addresses get `404.html`, a copy of the fallback page of the router. It arrives in English and changes to the language of the address.
- F15: the picture of shared links is a photo of the site itself, made by `pnpm og:build`. The address of the site comes from Vercel during the build.
- F16: `scripts/measure.ts` runs Lighthouse instead of Lighthouse CI, so the same command works here and in CI, and can save the numbers that the site shows. `scripts/serve.ts` replaced `sirv` because it also compresses and answers with the 404 page, like the host.
- Review with the animation and interface skills: the pen now measures everything before it writes, the orbit can be stopped, and there is a link to skip the header.
- Feedback after F16: the large headings of OckhamLink were drawn twice. The generator guessed what was a letter with a median filter, and in a bold heading the letters cover more than half of any window, so parts of them were taken for shapes. The first fix, a wider window, only moved the limit. Now each screen is captured with and without its text, and the difference is the text. It also fixed the QR codes.
- Feedback on the edges of the screens: a tilted line of one pixel pulses, because it falls whole on one row and in halves on the next two. The line of a sheet now has two pixels and a softer tone, and an invisible margin around it, without which Chromium also cut the edge in steps. A test measures both at three window sizes.
