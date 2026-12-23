# 0004. Show the apps as pictures that follow one clock
Status: Accepted
Date: 2026-12-22

## Context

The project pages need to show each app being used, first by itself and then by the visitor. VSentinel is private, so its code cannot be in this repository or in the browser of a visitor. TiaBete is public, but it needs an account, a database and a sensor to work.

A demonstration has around 20 seconds and many things that move together: the pointer, the camera, the explanations with their lines, and the state of the app. It also has to be paused, dragged to any moment and used by the visitor, who can stop at each press for as long as they want.

## Decision

The real apps run on a local copy with invented data, and a script photographs each state of a path. `pnpm demo:build` stores one image for each screen and, for what a press changes, only the part that changed.

On the page, everything on the stage is a pure function of the time. One clock calls these functions on each frame, and they only write `transform`, `opacity` and `clip-path`. The pointer that demonstrates and the visitor use the same scene: for the visitor, the clock stops at each press and waits. React renders the parts once, and it only renders again when something discrete changes, such as the step or who is in control.

Each project has its own folder with a scene, its states and its words. The player does not know any of them.

## Alternatives considered

- **Embedding the apps**: it would be the most real option. However, it would publish the code of VSentinel, and it would load a second React application with its own dependencies.
- **Video**: it is the simplest to record, but it cannot be used, it does not follow the theme or the language, and it costs a few megabytes.
- **An animation library with timelines, such as GSAP**: it also has a clock that can be paused and dragged. For us it would add weight to do what a few small functions already do, and the pause at each press would still be ours.
- **Rebuilding the screens in HTML**: the text would be sharper and could be translated, but it would no longer be the real app.

## Consequences

- Any moment can be asked for directly, therefore dragging, pausing and testing are simple. The tests check, without a browser, that each place to press is inside the frame when it waits.
- The states weigh less than 250 KB for each project, and they are only downloaded when the demonstration is near the screen.
- The text of the apps stays in the language of the capture. Only the explanations are translated.
- When an app changes, the capture has to run again, and the places of the scene may need an adjustment.
- The visitor can only follow the path that was photographed. This is why the place to press is always marked.
