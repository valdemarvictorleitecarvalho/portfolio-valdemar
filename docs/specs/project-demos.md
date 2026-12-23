# Demonstrations on the project pages

Status: approved by Valdemar on 2026-12-22, after four rounds of grilling and two prototypes. OckhamLink and Data Portal were added on 2026-12-23, when he asked for their pages. Extends `portfolio.md`; when they disagree about the project pages, this one wins.

## Context

The project pages are complete but still. After a drawing becomes a screen nothing else happens, and nobody uses the apps they talk about. Valdemar brought five product launch videos as references. They share a grammar: a character that never leaves, the app being used, data that happens, and scenes that become the next one instead of cutting.

The first prototype was a film for each project. He found it too much of a presentation: it told about the apps instead of using them. The second one, approved, is a demonstration that the visitor can take over.

## Goal

A visitor watches each app being used, understands what happens at each step, and can use it without leaving the page. All of it inside the visual identity of the site.

## Out of scope

- Running the real apps in the page. The code of VSentinel is private, so the demonstration is made of pictures of its real states.
- Sound, video files, WebGL, animation libraries, mascots, glows, gradients and new colours.
- The order of the sections, the interactive system in "How it works" and the "Screens" section.

## Requirements

- **R1 Demonstration.** In the place of the cover, 20 to 25 seconds long. It starts and ends on the cover.
- **R2 One identity for each project.** VSentinel is **an inspection**: the lens leads, and things move straight and exact. TiaBete is **one day, one line**: the pen leads, and things move along a soft curve that never breaks. OckhamLink is **a cut**: what is not needed falls, and what is left finds its place. Data Portal is **a route**: it turns at right angles and stops at each thing that was found.
- **R3 The app in use.** A pointer goes through a real path, and each press changes the screen as the app does.
  - VSentinel: choose the repository and the tools, run the test, read the comment, mark what it found, compare.
  - TiaBete: see the glucose, register a meal, see it in the day, ask the assistant about a banana.
  - OckhamLink: paste a long address, cut it, go to the other side and see where a short link leads.
  - Data Portal: look for a table, open it, ask for access and see the group that already gives it.
- **R4 Explanations.** Short notes in the margin, each with a red line to the exact place it talks about. No slogans, and nothing flies without a cause in the app.
- **R5 The visitor can take over.** At any moment, from the control or by pressing the app. The time then stops at each press and waits. The place to press gets the mark of the project (lens or pen), and the margin says what to do, next to the same mark.
- **R6 Control.** The time is a line of the drawing that can be dragged, with the steps written on it. There is a pause, and a way to see it again. It plays by itself once per visit, when most of it is in view. Scrolling is never held.
- **R7 Controls that belong to the site.** An icon without a box, an underlined word and a dimension line, as in the home. No pairs of filled and outlined buttons, no tabs. Redline is never a background.
- **R8 Truth.** No comment is invented for a tool, no tool is shown failing, and the bars of the comparison rise together. "Sample data" is visible all the time.
- **R9 Section scenes.** Each one lasts up to 4 seconds and ends on a still picture that explains the text next to it.

| Section | VSentinel | TiaBete |
| --- | --- | --- |
| Problem | The lens crosses the text and the noise falls apart | Three loose tasks become one line |
| Decision 1 | Six tools fit the same port, and the rule does not move | The app waits, and the person writes the number of the doctor |
| Decision 2 | A message falls, the clock goes around and brings it | The line of the sensor breaks and goes on from the last reading |
| Decision 3 | Five answers arrive, and one place stays empty until time is over | The pantry goes into the database, and only the matching recipes come out |
| Decision 4 | One database stops and comes back, with its copies and no spare | |
| Result | 100 squares, 98 fill | 447 dots, 102 get darker and the pen circles one. Then 143 people |

| Section | OckhamLink | Data Portal |
| --- | --- | --- |
| Problem | A long address does not fit on the poster until it is cut | Tables that were everywhere come to one place |
| Decision 1 | Two requests together, and the counter gives a code to each | People reach tables through a group, and the direct way is the exception |
| Decision 2 | The link is saved in both directions | Half a link waits for the other half before it is shown |
| Decision 3 | Files wait on one cloud, a container starts on the other | The next page is there before anyone asks |
| Result | The app is turned off, the code stays open | 1,109 users and 250 groups, one dot each |

- **R10 Phones.** The same path, framed vertically and closer, with the notes above the app. On a phone the cover is cropped to the same frame, so the demonstration fits in its place.
- **R11 No motion.** With reduced motion or without JavaScript there is the cover and the last picture of each scene, with no controls. A device that cannot keep up goes to the cover, and can still play it by hand.
- **R12 Budgets.** The ones of `portfolio.md`. Images of the states up to 250 KB for each project, asked for only when the demonstration is near the screen. Between two states of the same screen only the part that changed is stored.
- **R13 Growth.** Another project gets a demonstration with its states, its scene and its words, without changing the player.

## Acceptance criteria

- **CA1 (R1)** Given a demonstration that ended, then the cover itself is what is on the screen, and nothing below it moved since the page opened.
- **CA2 (R6)** Given a visitor who scrolls during the demonstration, then the page scrolls at once.
- **CA3 (R6)** Given a demonstration that is playing, when the visitor pauses it, leaves the screen or changes tab, then it stops, and it goes on from the same point.
- **CA4 (R6)** Given a page opened for the second time in a visit, then the cover is there and a control plays the demonstration.
- **CA5 (R5)** Given a visitor who took over, when they press each marked place, by pointer, touch or keyboard, then they reach the end. Without a press, nothing goes on.
- **CA6 (R6)** Given the line of time, when it is dragged or moved with the arrows, then the app shows the state of that moment.
- **CA7 (R4, R9)** Given each enabled language, when the site is built, then every demonstration and scene has all its words, or the build fails.
- **CA8 (R10)** Given a viewport of 390 or 320 pixels, when the demonstration goes through all its steps, then no note is cut and nothing scrolls sideways.
- **CA9 (R11)** Given reduced motion or no JavaScript, then the cover and the last picture of each scene are there, with no controls.
- **CA10 (R12)** Given the production build, when `pnpm measure` runs, then every budget passes on both project pages.
- **CA11 (R3)** Given a stored part of a state, when it is over the screen before it, then the result is the picture of the real app.

## Edge cases

- The page is opened in the middle, with a hash: the demonstration waits until its place is on the screen.
- The window changes size, or the theme or the language changes, during the demonstration.
- Images are still loading, or one fails: the cover is what is seen until all of them are there.
- Session storage is blocked: it plays each time.
- The visitor asked the browser to save data: it does not play by itself.

## Test plan

- Vitest: the time (press, wait, jump, end), the geometry of each scene (every place to press is inside the frame when it waits), the words in each language, the parts of the states.
- Playwright, in Chromium and Firefox: CA1 to CA6, CA8 and CA9. Axe on both pages.
- `pnpm measure`: CA10. Looking at the demonstration moment by moment: R8.

## Risks and open questions

- **Q2** The page of Data Portal says that he worked in a team, because the history of the repository shows one.
- **Q1** The Spanish words need a fluent reader. Valdemar approved the Portuguese ones.
- **Risk** A real phone was not measured yet. R11 has a way out, but the limit has to be tuned on a device.
- **Risk** The states are pictures, so they get old when the apps change. The capture is a script, and it can be run again.
- **Risk** Too much motion tires. Only one thing plays at a time, and a scene that does not help its text is removed in the last slice.
