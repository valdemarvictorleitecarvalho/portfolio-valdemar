# The skills map, at the size of the rest of the home

Status: asked by Valdemar on 2026-12-24. The structure of the map was judged sound, so this needs no prototype.

## Context

The map is drawn by hand from real data, with the line types of technical drawing and the red pen. It does not look
generated. The other parts of the home grew after `scenes.md`, and this one stayed small.

## Out of scope

The structure of the map (horizontal from 1024 px, one line at a time from top to bottom below), its data and its
texts. The other parts of the home.

## Requirements

- **R1** The name of the part starts on the same left edge as "How I work", in the same letters and at most as large.
- **R2** On the wide map every name is at least 14 px, at any width, and no name touches another.
- **R3** Below 1024 px a line is chosen by a word underlined in red, not by a box. Stops are written in larger letters.
- **R4** The red line of the narrow map ends at the last stop.
- **R5** The space between parts stays the one of `spacing-and-review.md`.

## Acceptance criteria

- **CA1 (R1)** Given 1440×900, then both names start at the same x.
- **CA2 (R2)** Given each language at 1024 and 1440, then every name on the map is 14 px or more and none overlaps.
- **CA3 (R3)** Given 390×844, then no choice has a border on top or at the sides.
- **CA4 (R5)** `e2e/spacing.spec.ts` passes.
