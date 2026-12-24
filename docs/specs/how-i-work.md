# How I work, as one branch

Status: approved by Valdemar on 2026-12-24, after the prototype in `docs/private/sketches/how-i-work`. Replaces the section of R4 and CA5 of `scenes.md`, and CA18 of `portfolio.md`.

## Context

The section showed four mechanisms on one toy function. It did not show how Valdemar works: testing an idea, writing, designing, agreeing, splitting, building, reviewing and shipping, alone and leading a team.

## Goal

A recruiter reads the whole process in ten seconds, and can open any step of it.

## Out of scope

The other parts of the home and the project pages. The four old demonstrations leave the site.

## Requirements

- **R1** A branch leaves `main`, has one commit for each step and merges at the end. It is the map at the top and the line beside the text.
- **R2** Nine steps: test the idea, write, architect, refactor, agree, split, build, review, ship. Each has one headline, a few short sentences and one object to handle.
- **R3** From refactor to review, the steps done with a team, the line forks.
- **R4** Every claim traces to the resume, the code, the lab documents or Valdemar's own account. VTEX content follows R7 of `portfolio.md`; no names of colleagues.
- **R5** The rules of `scenes.md` (R1, R7, R8) stay. Text over a drawing that scales is HTML.
- **R6** The part keeps its anchor, its title, its place on the home and the space around it.

## Acceptance criteria

- **CA1 (R1)** Given 1440×900 or 390×844, then the nine steps are listed before the first one, and each leads to its step.
- **CA2 (R2)** Given a keyboard, then every object answers.
- **CA3 (R3)** Given the steps done with a team, then two lines run beside them.
- **CA4 (R5)** Given reduced motion or no JavaScript, then every text is there, the other choices of each object included. Given 320 pixels, nothing scrolls sideways. No serious axe violation in any theme.
- **CA5 (R1)** Given a pointer, the merge is held; given a keyboard, it is pressed.
- **CA6 (R6)** `e2e/spacing.spec.ts` and `e2e/skills.spec.ts` pass, and the home loads at most 150 KB of JavaScript.

## Edge cases

The ones of `scenes.md`. On a phone the task graph goes down, so that its points can be touched.

## Test plan

Vitest for the data and the placing of each drawing, and for the texts and answers of each object. Playwright in Chromium and Firefox for CA1 to CA6. `pnpm check`, `pnpm test:e2e`, `pnpm measure`.

## Risks

- **Q1** The new English and Spanish texts need Valdemar's reading. The Spanish is machine-drafted.
