# Films on the project pages

Status: agreed with Valdemar on 2026-12-22, in three rounds of grilling. The construction starts once he approves a video of the prototype. Extends `portfolio.md`; when they disagree about the project pages, this one wins.

## Context

The project pages are complete but still. After a drawing becomes a screen nothing else happens, and nobody uses the apps they talk about. Valdemar brought five product launch videos as references. They share a grammar: a character that never leaves, the app being used, text that acts, data that happens, and scenes that become the next one instead of cutting.

## Goal

Each project page moves like the project it tells about, inside the visual identity of the site.

## Out of scope

- Pages for OckhamLink and Data Portal. The system has to accept them later with content only.
- Sound, video files, WebGL, animation libraries, mascots, glows, gradients and new colours.
- The order of the sections, the interactive system in "How it works" and the "Screens" section.

## Requirements

- **R1 Opening film.** In the place of the cover, 10 to 12 seconds long. It starts from the screen that came from the home and ends exactly on the current cover.
- **R2 Two identities.** VSentinel is **an inspection**: the lens leads, and things move straight, exact and in parallel. TiaBete is **one day, one line**: the pen leads, and things move along a soft curve that never breaks between scenes.
- **R3 The app in use.** What moves are pieces of the real screens, with a cursor or a touch using them. Pieces leave the screen and come back to it.
- **R4 Words.** Three or four short phrases per film, in the language of the page. Words arrive one by one. Valdemar reviews them.
- **R5 Section scenes.** Each one lasts up to 4 seconds and ends on a still picture that explains the text next to it.

| Section | VSentinel | TiaBete |
| --- | --- | --- |
| Problem | The lens crosses the text and the noise falls apart | Three loose tasks become one line |
| Decision 1 | Six tools fit the same port, and the rule does not move | The app waits, and the person writes the number of the doctor |
| Decision 2 | A message falls, the clock goes around and brings it | The line of the sensor breaks and goes on from the last reading |
| Decision 3 | Five answers arrive, and one place stays empty until time is over | The pantry goes into the database, and only the matching recipes come out |
| Result | 100 squares, 98 fill | 389 dots, the pen circles one. Then 143 people |

- **R6 Control.** Everything plays by itself once, when it comes into view. Each film can be paused and seen again. The film plays on the first opening of its page in a visit; after that the cover is there, with a button to see it. Scrolling is never held.
- **R7 Truth.** No tool is shown winning or failing by name, and no comment is invented for a tool. "Sample data" is visible during the whole film. Numbers come from the resume.
- **R8 Phones.** The same film, framed vertically and with fewer pieces. A device that cannot keep up goes straight to the cover.
- **R9 No motion.** With reduced motion or without JavaScript, films and scenes are their last picture.
- **R10 Budgets.** The ones of `portfolio.md`. `transform`, `opacity` and `clip-path`, plus a light blur only in passages of up to 300 ms. A film adds no image that the page does not already have.
- **R11 Growth.** Another project gets a film with a score and its words, without changing the player.

## Acceptance criteria

- **CA1 (R1)** Given a film that ended, when its last picture is compared with the cover, then they are the same, and nothing below it moved.
- **CA2 (R1, R6)** Given a visitor who scrolls during the film, then the page scrolls at once and every section is readable.
- **CA3 (R6)** Given a film that is playing, when the visitor pauses it, leaves the screen or changes tab, then it stops, and it goes on from the same point.
- **CA4 (R6)** Given a page opened for the second time in a visit, then the cover is ready and a button plays the film.
- **CA5 (R4)** Given each enabled language, when the site is built, then every film and scene has all its words, or the build fails.
- **CA6 (R7)** Given any moment of the VSentinel film, then no tool name is next to an empty answer or to a better result, and "Sample data" is visible.
- **CA7 (R8)** Given a viewport of 390 pixels, when the film plays, then no text or piece is cut and nothing scrolls sideways.
- **CA8 (R9)** Given reduced motion or no JavaScript, then the cover and the last picture of each scene are there, with no controls.
- **CA9 (R10)** Given the production build, when `pnpm measure` runs, then every budget passes on both project pages.
- **CA10 (R3)** Given a piece of a screen, when it is back in its place, then it matches the screen under it.

## Edge cases

- The visitor arrives from a shared link, with no screen coming from the home: the film starts from the same picture.
- The page is opened in the middle, with a hash: the film waits until its place is on the screen.
- The window changes size, or the theme or the language changes, during the film.
- Images are still loading: the film waits for them, and the cover is what is seen until then.
- Session storage is blocked: the film plays each time.

## Test plan

- Vitest: the score (duration, order, last picture), the player (play, pause, replay, visit), the words in each language.
- Playwright, in Chromium and Firefox: CA1 to CA4, CA7, CA8 and CA10. Axe on both pages after the films end.
- `pnpm measure`: CA9. Reading the film frame by frame: CA6.

## Risks and open questions

- **Q1** The phrases of the films and scenes need the review of Valdemar. The Spanish ones need a fluent reader.
- **Risk** A real phone was not measured yet. R8 has a way out, but the limit has to be tuned on a device.
- **Risk** Too much motion tires. Only one thing plays at a time, and a scene that does not help its text is removed in the last slice.
