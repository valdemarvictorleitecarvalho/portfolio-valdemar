# In the field

Status: approved by Valdemar on 2026-12-23, after two rounds of grilling. Extends `portfolio.md`; when they disagree about this section, this one wins.

## Context

The site shows what Valdemar built, but not that his work took him to other places and that the press used his picture. He has photos of the week of Campus Mobile in São Paulo (February 2026) and of a day at the office of VTEX in João Pessoa (13 August 2025).

## Goal

A recruiter who only skims the home sees that he travelled for his work, presented it and was selected among many. It looks like this site and not like a gallery.

## Out of scope

- The page of TiaBete, except for the number that was wrong.
- Lightbox, carousel, autoplay, filters over the photos.
- The photo of the wall of screens with numbers of orders and names of internal services.

## Requirements

- **R1 Section.** "In the field", on the home, between the experience and the skills map.
- **R2 Scale.** A dimension line with São Paulo, Campina Grande and João Pessoa, to scale, west on the left. The distances are calculated from coordinates and never written by hand. It is drawn from Campina Grande to both sides.
- **R3 Drawing first.** Each photo starts written in characters, like the portrait, and the red pen turns it into the photo as it comes into view. It asks nothing from the visitor.
- **R4 One large, the others small.** Each stop has a main photo. Choosing a small one puts it in the large place and the large one in its place, and the pen passes over it again.
- **R5 Him.** Where there are more people, a red line points to him.
- **R6 Truth.** TiaBete was a **semi-finalist**, never a finalist: one of 102 projects chosen among 447, with a link to the official list. It replaces "389 teams" on the site and in the resumes. The photo opens an article of Plurale, with a link and the credit of the photographer. It is not the cover of the magazine.
- **R7 Privacy.** Everybody in the photos agreed to appear (he checked). No names. Addresses, names and codes on a screen in a photo are blurred by the script. The files have no camera data and no location.
- **R8 Growth.** A new photo is a line in `photos.ts`, a caption in each language and `pnpm photos:build <folder>`.
- **R9 Budgets.** The ones of `portfolio.md`. The characters and the photos are asked for only when the section is near.
- **R10 No motion.** With reduced motion or without JavaScript, the photos are simply there.

## Acceptance criteria

- **CA1 (R2)** Given the coordinates of the three cities, then the line shows 2,147 km and 115 km, and the lengths of its parts have the same proportion.
- **CA2 (R3)** Given a visitor who goes down the page, when a photo is in the middle of the screen, then no character covers it.
- **CA3 (R4)** Given a stop, when a small photo is chosen by pointer, touch or keyboard, then it becomes the large one, the caption changes, the old one takes its place and nothing on the page moves.
- **CA4 (R6)** Given each language, then the text says semi-finalist, 102 and 447, and "389" is nowhere in the build.
- **CA5 (R7)** Given the published files, then none has EXIF data.
- **CA6 (R9)** Given the production build, then the home loads at most 150 KB of JavaScript, and no photo is asked for before the section is near.
- **CA7 (R10)** Given reduced motion or no JavaScript, then every photo of the first view is visible and no canvas is drawn.
- **CA8** Given a viewport of 320 pixels, then nothing scrolls sideways and no label of the line touches another.

## Edge cases

- The characters fail to load: the pen shows blank paper and then the photo.
- A small photo is chosen before its large file arrives: the old one stays until the new one is ready.
- The theme changes while a photo is still characters.
- The page is opened at `#field`.

## Test plan

- Vitest: distances and proportions, the change of places, the grids and the blur of the script, the words in each language.
- Playwright, in Chromium and Firefox: CA2, CA3, CA7, CA8. Axe in both themes.
- `pnpm check` for CA6, and `pnpm measure`.

## Risks and open questions

- **Q1** The photo of Claro only exists in 480×640. The scene was enlarged by a model, and the face was kept from the original because the model changed it.
- **Q2** The Spanish words need a fluent reader.
- **Q3** There is a startup called Tia Bete, also about diabetes, which is not his. A recruiter who searches the name finds it first.
