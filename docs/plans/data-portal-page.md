# Plan (spec: docs/specs/data-portal-page.md)

All slices are delegated: Valdemar asked for the implementation, as on the OckhamLink page.

- [x] P1: The rules of the catalog, the access, the text in pieces, the memory and the groups. Covers CA1, CA4, CA5, CA6. Test: `pnpm test vault`
- [x] P2: The `vault` block of a page, its words in three languages, and the covered names. Covers R1, R2. Test: `pnpm test page`
- [x] P3: The catalog and the way to the access. Covers R3, R4, CA2, CA3. Test: `pnpm test:e2e work`
- [x] P4: The decisions, the result, and the old small drawings removed. Covers R5, R6, R7. Test: `pnpm check`
- [x] P5: Both themes, three widths, reduced motion, no JavaScript and the budgets. Covers CA7, CA8. Test: `pnpm test:e2e && pnpm measure`

## Decisions along the way

- The title stays the standard one, like the other project pages, not covered as in the prototype.
- The rule that holds back unfinished text was written from the behaviour, not from the portal's code (R8).
- The small drawings of Data Portal were removed, as those of OckhamLink were.
- The table has four columns: with five, their names broke in two beside the desk.
- Without JavaScript the data is shown, because access cannot arrive.
- The page takes a new key per language, so no step or typed text passes from one to another.

