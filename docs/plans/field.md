# Plan: In the field (spec: docs/specs/field.md)

Every slice is delegated, as Valdemar chose. Each one ends with a green `pnpm check` and one local commit.

- [x] C1: The right number of Campus Mobile, on the site, in the drawing of the result of TiaBete and in the resumes
      Covers: R6 / CA4        Test: `pnpm test scenes && pnpm check`
      Likely files: `src/features/projects/data/tiabete/*`, `src/features/demo/scenes/tiabete/sections.tsx`, `public/*.pdf`
- [x] C2: The photos. A script crops them, blurs what is private, and writes each one in characters
      Covers: R3, R7, R8 / CA5        Test: `pnpm test generate-photos`
      Likely files: `scripts/generate-photos.ts`, `src/features/field/data/*`
- [x] C3: The section: the line to scale, the two stops, the pen, and changing a photo
      Covers: R1 to R5, R9, R10 / CA1 to CA3, CA6 to CA8        Test: `pnpm test field && pnpm test:e2e field sections`
      Likely files: `src/features/field/{model,components}/*`, `src/app/routes/home.tsx`, `src/shared/ui/drafted.tsx`
- [x] C4: Looked at in both themes, three languages and three widths. Numbers of the site, README and progress
      Covers: CA6, CA8        Test: `pnpm check && pnpm test:e2e && pnpm measure`
      Likely files: `src/config/measured.json`, `README.md`, `PROGRESS.md`, `AGENTS.md`

## Decisions made on the way

- The photos are written in characters in the browser and not in the image. An image would be a negative in the dark theme, and the engine of the portrait is already on the page.
- On a phone the line stays horizontal, like on a computer. Standing up, the two cities that are 115 km apart would be on top of each other, or the scale would be a lie.
- The model that enlarged the photo of Claro changed the face, so the face comes from the original, only smoothed.
- The three places of the site that said "389 teams" came from the resume. The official page of Campus Mobile says 447 projects and 102 chosen.
