# The TiaBete page

Status: approved by Valdemar on 2026-12-24, after the prototype in `docs/private/sketches/tiabete`.

## Context

The page of TiaBete still has the mould of the start: a drawing of boxes and small drawings beside the text.

## Identity

VSentinel is the pen that corrects. OckhamLink is the razor that cuts. Data Portal is the cover that leaves. TiaBete is the line of glucose: names settle into the goal, and what happens in the app is drawn as a line.

## Out of scope

- The other project pages and the home.
- A new demonstration on the cover: the one of today stays.
- A calculation of insulin doses: none was found in the public code.

## Requirements

- **R1** The header, the link back, the title, the cover with its demonstration, the side menu, the next project and the footer are the same as on the other project pages.
- **R2** The letters of each part name arrive at the height of readings, red when far from the line, and settle as the page scrolls.
- **R3** "Problem" is one invented day: readings, meals and doses, loose or on one line, and a range that goes through the hours.
- **R4** "How it works" draws each scenario as a line between the parts of the system, one step at a time. Below it, a reading against the two goals of a person.
- **R5** The decisions are laid out as on the other pages, each with one thing to move: the ratio that the person types; the saved, sensor or written reading; the pantry and the recipes.
- **R6** "Result" has one stroke for each of the 447 projects, and 102 of them rise.
- **R7** The screens hang at three heights from one line, drawn by the pen.
- **R8** The author of the assistant is credited at github.com/joaobrnd.

## Acceptance criteria

- **CA1 (R4)** Given goals of 70 and 180, then 69 is low, 70 and 180 are inside and 181 is high.
- **CA2 (R5)** Given less than 5 minutes, then the saved reading answers. Given 5 or more, then the sensor, or what was written when the sensor is off.
- **CA3 (R5)** Given the ratio fields, then they start empty.
- **CA4 (R5)** Given the pantry, then only recipes with any of their ingredients go to the phone, the fullest first.
- **CA5 (R6)** Given 447 strokes, then exactly 102 rise.
- **CA6 (R2, R3)** Given reduced motion or no JavaScript, then every name is straight, the day is on one line and every text can be read.
- **CA7 (R1, R7)** Given 320 pixels, nothing scrolls sideways. No serious axe violation. The space between parts is the one of `spacing-and-review.md`.

## Edge cases

- The range of the day is before the first meal.
- Nothing in the pantry matches a recipe.
- The language changes: the page starts again.

## Test plan

- Vitest: the rules (`model/glucose.test.ts`) and the content (`model/page.test.ts`).
- Playwright, in Chromium and Firefox: CA2 to CA4, CA6, CA7.
- `pnpm check`, `pnpm test:e2e`, `pnpm measure`, and looking at the page in two themes and three widths.

## Risks and open questions

- **Q1** The English and Spanish texts of the new controls are drafts.
- **Q2** Closed: the database of the app is now versioned in its repository, and the page follows its rule. The recipes of the page are still invented.
- **Q3** Closed: the records screen reads what was logged. The page shows it with fictional data.
