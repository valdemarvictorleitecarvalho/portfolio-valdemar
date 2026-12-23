# Plan: Demonstrations on the project pages (spec: docs/specs/project-demos.md)

Every slice is delegated, as Valdemar chose. Each one ends with a green `pnpm check` and one local commit.

- [x] D1: Prototype, kept in `docs/private/` since it is thrown away. The first one (films) was refused, the second one (demonstrations) was approved
      Covers: R1 to R7        Test: Valdemar used it
- [x] D2: States of the apps. A script turns the pictures of a path into one image for each screen and one small part for each change
      Covers: R3, R12 / CA11        Test: `pnpm test generate-demo`
      Likely files: `scripts/generate-demo.ts`, `src/features/demo/data/*`
- [x] D3: The time, and VSentinel, already with its frame for phones: watch, take over, pause, drag, see again
      Covers: R1 to R8, R13 / CA1 to CA7, CA9        Test: `pnpm test demo && pnpm test:e2e demo`
      Likely files: `src/features/demo/{model,hooks,components,scenes}/*`, `docs/adr/0004-*.md`
- [x] D4: TiaBete, in both frames
      Covers: R2, R3 / CA1, CA5, CA7        Test: `pnpm test demo && pnpm test:e2e demo`
      Likely files: `src/features/demo/scenes/tiabete/*`
- [x] D5: Both checked on phones, step by step, with the cover cropped to the same frame
      Covers: R10 / CA8        Test: `pnpm test demo && pnpm test:e2e demo`
      Likely files: `src/features/demo/scenes/*`, `src/features/projects/components/project-page.css`
- [x] D6: The section scenes of VSentinel: problem, three decisions and result
      Covers: R9, R11 / CA7, CA9        Test: `pnpm test scenes && pnpm test:e2e work`
      Likely files: `src/features/demo/scenes/vsentinel/*`
- [x] D7: The section scenes of TiaBete: problem, three decisions and result
      Covers: R9, R11 / CA7, CA9        Test: `pnpm test scenes && pnpm test:e2e work`
      Likely files: `src/features/demo/scenes/tiabete/*`
- [x] D8: Polish: slow devices, review with the animation skills, budgets, numbers of the site
      Covers: R11, R12 / CA2, CA8, CA10        Test: `pnpm measure && pnpm test:e2e`
      Likely files: `src/features/demo/*`, `AGENTS.md`, `PROGRESS.md`
- [x] D9: Pages of OckhamLink and Data Portal: story, system step by step, decisions and result, in three languages
      Covers: R4, R12 of `portfolio.md`        Test: `pnpm test page && pnpm test:e2e work`
      Likely files: `src/features/projects/data/{ockhamlink,data-portal}/*`
- [x] D10: Demonstration and drawings of OckhamLink
      Covers: R1 to R11 / CA1, CA5, CA7, CA8        Test: `pnpm test demo && pnpm test:e2e demo`
      Likely files: `src/features/demo/scenes/ockhamlink/*`, `src/features/demo/model/window.ts`
- [x] D11: Demonstration and drawings of Data Portal
      Covers: R1 to R11 / CA1, CA5, CA7, CA8        Test: `pnpm test demo && pnpm test:e2e demo`
      Likely files: `src/features/demo/scenes/data-portal/*`

## Decisions made along the way

- The references are launch videos of other brands. They stay out of the repository, and only their grammar is used: no image, text or character comes from them.
- The visitor uses pictures of the app, not the app: the code of VSentinel is private.
- Everything on the stage is a pure function of time. The visitor and the pointer that demonstrates use the same scene; the only difference is that the time stops at each press.
- An observer of the screen can deliver two reports at once. Reading the first one made the demonstration never load for some visitors. Always read the last one.
- What moves is only prepared when it is near the screen, and the clock of the footer waits for the browser to be free. Before that, opening a project page blocked a phone for twice as long.
- `pnpm measure` needs the laptop plugged in. On battery the same commit went from 100 to 77 on the home.
- The short code on the screens of OckhamLink is the one that the app gives to its link number 1043. The first capture had an invented code of four characters, which the real API would refuse.
- Data Portal shows its real suggestion of groups before a request. It explains better than anything else why access lives in groups.
- The documents of VTEX Lab were read to enrich the pages. Only what Valdemar wrote and what the code confirms was used, without names, addresses, results of experiments or anything that is not decided yet.
