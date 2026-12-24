# Scenes

Status: approved by Valdemar on 2026-12-23, after two rounds of grilling, four sketches and a prototype that moves. Extends `portfolio.md` and `field.md`; when they disagree about these parts, this one wins.

Since 2026-12-24, R4 and CA5 of "How I work" are replaced by `how-i-work.md`.

## Context

The first scene has a strong identity. After it, "How I work", "Experience", "In the field" and the page about the site went back to a mould: a title, a sentence under it, boxes with a border, a list of a resume, three equal columns. That is what a page made by an AI looks like. The information is right and stays.

## Goal

Each part is **one large object that the visitor can move**, made of what already belongs to the site: characters, the red pen and the lens. No two parts begin in the same way.

## Out of scope

- The first scene, the closing scene, the skills map and the structure of the project pages. There, only the buttons and the phrases change.
- A part about what was refused during the work. He does not want it.
- Numbered sheets, title blocks, blueprint paper, crosshair cursors: other portfolios already look like that.

## Requirements

- **R1 No mould.** No box around content, no dark button, no pill, no columns of equal text, no arrow after a link. A control is a word underlined in red.
- **R2 In the field.** Brazil is written with the letters of each state, from the official outline of IBGE.
  - The name of the section is alone and complete at the start. Then it shrinks to a corner and stays visible, behind the map.
  - The order is the one of the trips: João Pessoa in 2025, São Paulo in 2026. The lens enlarges Paraíba, where the first trip would be too small to see.
  - On the way to São Paulo the kilometres are counted and the states that the line crosses become dark. Which ones is calculated.
  - The ten photos keep what they already do. Scrolling is never held, and the section takes about four screens.
- **R3 Experience.** Time is written with the name of what was going on, one row for each thing, to scale. The title is part of the instrument: the red line fills it. What is ahead is sparse. Every text of today stays visible.
- **R4 How I work.** Code, large, on the page. The red pen corrects it: a circle on what failed, a tick on what passed, a line through what was refused. The test still runs, the port still takes any tool (also by dragging), and the comment box still takes any text. The merge is held, not clicked.
- **R5 About the site.** The first screen comes apart in layers. Each layer explains itself. The numbers are a sentence, measured by `pnpm measure`.
- **R6 Words.** No phrase that only balances two halves. The five changes that he approved, in three languages.
- **R7 Budgets.** The ones of `portfolio.md`. What is below the first screen arrives when it is near.
- **R8 Everyone.** Everything works by keyboard and by touch. With reduced motion the scenes are finished and still. Without JavaScript every text, photo and link is there.

## Acceptance criteria

- **CA1 (R2)** Given each language and widths from 320 to 1440, when the section starts, then its whole name is on the screen.
- **CA2 (R2)** Given the coordinates of the two cities, then the states that turn dark are the ones that the straight line crosses.
- **CA3 (R2)** Given a visitor who scrolls down and up, then the same position always shows the same picture.
- **CA4 (R3)** Given any month, when the red line is moved by pointer, touch or arrows, then the title and the rows are filled up to it, and a screen reader hears what was going on.
- **CA5 (R4)** Given the test, when it fails and when it passes, then the mark of the pen is over the line that decided it.
- **CA6 (R4)** Given a keyboard or a screen reader, when the merge is activated, then it merges without holding.
- **CA7 (R5)** Given the page about the site, then every explanation of today can be read, also without JavaScript.
- **CA8 (R1)** Given the published pages, then no element has the class of the old buttons and boxes.
- **CA9 (R7)** Given the production build, then the home loads at most 150 KB of JavaScript, and every budget of `pnpm measure` passes.
- **CA10 (R8)** Given reduced motion or no JavaScript, then nothing is hidden. Given 320 pixels, nothing scrolls sideways. No serious axe violation in any theme.

## Edge cases

- The page opens at `#field` or `#experience`, or the visitor jumps there before the code arrives.
- A window too short for a photo and its text: they scroll instead of staying in place.
- The theme, the language or the size changes in the middle of a scene.
- The pointer leaves the window while the merge is held or a tool is dragged.

## Test plan

- Vitest: the moments of the map for each scroll position, the states that are crossed, the grid of the map, the rows of time, the words in each language.
- Playwright, in Chromium and Firefox: CA1, CA3 to CA7, CA10. Axe in both themes.
- `pnpm check`, `pnpm measure`, and looking at each scene in three languages, two themes and three widths.

## Risks

- **Q1** The new Spanish phrases need a fluent reader.
- **Q2** The code of the sections arrives later than before. A slow phone may show a section before it answers.
