# The Data Portal page

Status: approved by Valdemar on 2026-12-24, after the prototype in `docs/private/sketches/data-portal` and one round of changes.

## Context

The page of Data Portal still has the mould of the other projects before they got a form of their own: a drawing of the system, small drawings beside the decisions, and nothing that is only about this product.

## Identity

VSentinel is the pen that corrects. OckhamLink is the razor that cuts. Data Portal is the cover over what cannot be read yet, which leaves when the access arrives. Paper, ink, redline, type and the lens stay the ones of the site.

## Out of scope

- The other project pages and the home.
- A new demonstration on the cover: the one of today stays.

## Requirements

- **R1** The header, the link back, the title, the cover with its demonstration, the side menu, the next project and the footer are the same as on VSentinel and OckhamLink.
- **R2** The name of each part arrives under a cover that the scroll takes away.
- **R3** "Problem" has a catalog of invented table names. A search by name or owner leaves only what answers to it, and waits for the typing to stop, as the portal does.
- **R4** "How it works" is one table, `fact_sales_daily`, with its data covered. The visitor asks for access to the group that the agent suggests (14 tables open) or only to that table (1 opens). The request is pending until a VTEX colleague approves it, which the page lets the visitor do in their place. The answer of the agent arrives in parts and can be stopped.
- **R5** The decisions are laid out as on VSentinel and OckhamLink. Below each one there is one thing to move, on the same two columns: the control under the title, its effect under the reason. Loose requests or a group; an answer in pieces; a list after some minutes.
- **R6** "Result" has one dot for each of the 1,109 people, which can gather into the 250 groups.
- **R7** The screens are shown as on VSentinel: one below the other, drawn by the pen.
- **R8** No source code of VTEX is in the repository. The rule that holds back unfinished text is written again, from what it does.

## Acceptance criteria

- **CA1 (R3)** Given the name of the table of the story, then exactly one name of the catalog answers.
- **CA2 (R4)** Given a request to the group, when it is approved, then 14 tables are listed and the data can be read. Given a request for one table, then 1.
- **CA3 (R4)** Given the keyboard only, then the whole way to the access can be done, and the focus is never lost.
- **CA4 (R5)** Given a piece that ends in half a link, half a code word or an unfinished item of a list, then it is not shown.
- **CA5 (R5)** Given 20 minutes or a request for access, then the list is asked for again.
- **CA6 (R6)** Given 1,109 people and 250 groups, then every group has 4 or 5.
- **CA7 (R2, R4)** Given reduced motion or no JavaScript, then no name is covered and every text can be read.
- **CA8 (R1, R7)** Given 320 pixels, nothing scrolls sideways. No serious axe violation in either theme. The space between parts is the one of `spacing-and-review.md`.

## Edge cases

- The visitor leaves the answer before it ends, or stops it.
- The reason of the request is left empty.
- The theme or the size changes while the dots are drawn.
- The language changes: the page starts again.

## Test plan

- Vitest: the search, what is held back, what each request opens, the memory and the seats of the groups (`model/vault.test.ts`), and the content of the page (`model/page.test.ts`).
- Playwright, in Chromium and Firefox: CA2, CA3, CA5, CA7, CA8.
- `pnpm check`, `pnpm test:e2e`, `pnpm measure`, and looking at the page in two themes and three widths.

## Risks and open questions

- **Q1** The Spanish texts are a draft and need a fluent reader.
- **Q2** The first load of JavaScript is close to its limit. `pnpm measure` decides.
- **Q3** Names of tables, rows, people and who is in each group are invented, and the page says so.
