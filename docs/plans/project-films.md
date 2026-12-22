# Plan: Films on the project pages (spec: docs/specs/project-films.md)

Every slice is delegated, as Valdemar chose. Each one ends with a green `pnpm check` and one local commit. F1 is a gate: nothing after it starts before he approves the prototype.

- [ ] F1: Prototype of the two films, recorded as video. Kept in `docs/private/`, since it is thrown away
      Covers: R1, R2, R3, R4 / CA6        Test: Valdemar watches it
      Likely files: `docs/private/films/*`
      Track: delegated
- [ ] F2: The player. A score becomes animations with one clock that can be paused, seen again and taken to any moment
      Covers: R6, R9, R11 / CA2, CA3, CA4, CA8        Test: `pnpm test film && pnpm test:e2e film`
      Likely files: `src/features/film/{model,hooks,components}/*`, `docs/adr/0004-*.md`
      Track: delegated
- [ ] F3: Pieces of screens. A piece is a window onto the image that the page already has, with its place measured during the capture
      Covers: R3, R10 / CA10        Test: `pnpm test pieces && pnpm test:e2e film`
      Likely files: `scripts/capture-screen.ts`, `src/features/projects/data/*/pieces.generated.ts`
      Track: delegated
- [ ] F4: The film of VSentinel, on desktop and on phones, in the three languages
      Covers: R1, R2, R4, R7, R8 / CA1, CA5, CA6, CA7        Test: `pnpm test film && pnpm test:e2e film`
      Likely files: `src/features/projects/data/vsentinel/film.*`
      Track: delegated. Valdemar reviews the phrases
- [ ] F5: The film of TiaBete, on desktop and on phones, in the three languages
      Covers: R1, R2, R4, R8 / CA1, CA5, CA7        Test: `pnpm test film && pnpm test:e2e film`
      Likely files: `src/features/projects/data/tiabete/film.*`
      Track: delegated. Valdemar reviews the phrases
- [ ] F6: The scenes of VSentinel: problem, three decisions and result
      Covers: R5, R7, R9 / CA5, CA8        Test: `pnpm test scenes && pnpm test:e2e work`
      Likely files: `src/features/projects/components/scenes/*`
      Track: delegated
- [ ] F7: The scenes of TiaBete: problem, three decisions and result
      Covers: R5, R9 / CA5, CA8        Test: `pnpm test scenes && pnpm test:e2e work`
      Likely files: `src/features/projects/components/scenes/*`
      Track: delegated
- [ ] F8: Polish: only one thing plays at a time, slow devices, review with the animation skills, budgets
      Covers: R6, R8, R10 / CA2, CA7, CA9        Test: `pnpm measure && pnpm test:e2e`
      Likely files: `src/features/film/*`, `AGENTS.md` (the rule about blur)
      Track: delegated

## Decisions made along the way

- The references are launch videos of other brands. They stay out of the repository, and only their grammar is used: no image, text or character comes from them.
- Naming a tool next to an empty answer would look like a real result, so names are only shown before the answers arrive.
