# The OckhamLink page

Status: approved by Valdemar on 2026-12-24, after the prototype in `docs/private/sketches/ockhamlink`.

## Identity

VSentinel is the pen that corrects. OckhamLink is the razor that takes away what is left over: every cut leans the same way. Paper, ink, redline, type and the lens stay the ones of the site.

## Requirements

- **R1** The header, the link back, the title, the cover with its demonstration, the side menu, the next project and the footer stay as they are, as on VSentinel.
- **R2** The name of each part comes at the end of a long address, which the blade cuts away.
- **R3** "Problem" is a long address that the visitor cuts into a short link. A lens, or a button, shows where the link leads.
- **R4** "How it works" is a working shortener with the rules of the API and the same library, Sqids. The memory of the page takes the place of Redis, and the page says so.
- **R5** The decisions are laid out as on VSentinel. The blade goes through each title and leaves.
- **R6** The two screens of the app share one frame, with the blade between them.
- **R7** The space between parts is the one of `spacing-and-review.md`.

## Acceptance criteria

- **CA1** Given a complete address, when it is cut, then the counter goes up by one and both directions are stored. The same address again keeps its code.
- **CA2** Given an incomplete address or an unknown code, then the page says what the app would answer.
- **CA3** Given the slider of the blade, then it cuts by pointer and by keyboard.
- **CA4** Without JavaScript every text can be read. With reduced motion every cut is finished and nothing waits.
- **CA5** At 320 pixels nothing scrolls sideways. No serious axe violation in either theme.

## Out of scope

The pages of Data Portal and TiaBete.
