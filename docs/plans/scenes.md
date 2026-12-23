# Plan: Scenes (spec: docs/specs/scenes.md)

Every slice is delegated, as Valdemar chose. Each one ends with a green `pnpm check` and one local commit.

- [x] E1: Room for the scenes. What is below the first screen is hydrated when it is near
      Covers: R7 / CA9        Test: `pnpm test later && pnpm test:e2e sections`
      Likely files: `src/shared/lib/later.tsx`, `src/features/*/index.ts`, `src/app/routes/home.tsx`
- [x] E2: Words underlined in red instead of buttons and pills, and the phrases he approved
      Covers: R1, R6 / CA8        Test: `pnpm check`
      Likely files: `src/app/app.css`, `src/features/*/data/*`
- [x] E3: The map of Brazil
      Covers: R2, R8 / CA1 to CA3        Test: `pnpm test field map && pnpm test:e2e field`
      Likely files: `scripts/generate-map.ts`, `src/features/field/*`
- [x] E4: Experience, written with its own names
      Covers: R3 / CA4        Test: `pnpm test experience && pnpm test:e2e sections`
      Likely files: `src/features/experience/*`
- [x] E5: How I work, corrected by the pen
      Covers: R4 / CA5, CA6        Test: `pnpm test practice && pnpm test:e2e practice`
      Likely files: `src/features/practice/*`, `src/shared/ui/mark.tsx`
- [x] E6: The page about the site, taken apart
      Covers: R5 / CA7        Test: `pnpm test about && pnpm test:e2e about`
      Likely files: `src/features/about/*`
- [x] E7: Everything looked at again, measured and written down
      Covers: CA9, CA10        Test: `pnpm check && pnpm test:e2e && pnpm measure`
      Likely files: `docs/design/research.md`, `README.md`, `PROGRESS.md`, `AGENTS.md`

## Decisions made on the way

- The home went from 148.8 KB to 140.8 KB of JavaScript. React would have sent the large parts hidden, for a script to show, so `entry.server.tsx` writes each page whole, and `check:output` fails if anything is hidden.
- The map is three pictures drawn once and revealed by circles, so scrolling draws nothing. The grid of states is generated from the outline of IBGE and weighs 2 KB.
- Next to the photos the map rests while they go by. On a phone it comes before them, in a scene of 3.6 screens.
- In Experience the scroll brings the red line from 2023 to today, until the visitor takes it. Each text below starts under the month in which that work began.
- The code font got the accents of Portuguese and Spanish (1.2 KB more), because the time is written with words like COMPUTAÇÃO.
- In How I work the review comment sits exactly where the documentation is missing, and the fix takes its place. Only the last answer stays on the page, instead of a list that scrolls inside a box.
- A tool is dragged with a mouse or a pen, and touched with a finger, because dragging with a finger would stop the scroll.
- On the page about the site the scroll takes the screen apart and then gives each layer its turn. On a phone, or in a low window, the drawing stays on top and the texts go by, all of them open.
- The prototype said that the lens shows three times more characters. It is 336 for each 128, so the text now takes both numbers from the data.
- The page about the site says that it "opens with" its JavaScript, and not that it "loads" it: the number is the one of the first load, and the parts below arrive later.
