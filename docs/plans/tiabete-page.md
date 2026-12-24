# Plan (spec: docs/specs/tiabete-page.md)

All slices are delegated: Valdemar asked for the implementation, as on the other project pages.

- [x] P1: The rules of the reading, the sources, the recipes and the strokes. Covers CA1, CA2, CA4, CA5. Test: `pnpm test glucose`
- [x] P2: The `curve` block of a page, its words in three languages, and the credit. Covers R8. Test: `pnpm test page`
- [x] P3: The names, the day, the line between the parts and the reading. Covers R2, R3, R4. Test: `pnpm test:e2e work`
- [x] P4: The decisions, the result, the screens, and the old drawings removed. Covers R1, R5, R6, R7, CA3. Test: `pnpm check`
- [x] P5: Both themes, three widths, reduced motion, no JavaScript and the budgets. Covers CA6, CA7. Test: `pnpm test:e2e && pnpm measure`

## Decisions along the way

- The title stays the standard one, like on the other project pages, not settled as in the prototype.
- The boxes of the system gave way to one line. `Flow` and the small drawings had no other user, and were removed.
- The controls that Data Portal and TiaBete share are in `toys.css`.
- A review found that reduced motion left the day loose, that the meals were cut at 320 pixels and that the pantry could be pressed without JavaScript. Each has a test.
