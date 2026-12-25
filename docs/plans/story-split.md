# Plan: split the project page by story

Track: delegated. No change that a visitor can see.

## Why

`ProjectPageView` knew the four stories (razor, cover, pull request, glucose line) and chose between them in each part of the page, so a fifth one meant editing all of them.

## Design

- `components/stories/story.ts`: a `Story` says what goes in each place of the page. Everything is optional.
- One file for each story. `story-of.tsx` is the only one that knows them all.
- Slots instead of four page variants: the five parts, their headings and their texts are the same for every project, and four variants would repeat them.
- Content files and `model/page.ts` do not change.

## Acceptance

- [x] A test says what each project shows, written and green before the change (`project-page.test.tsx`).
- [x] `project-page.tsx` and `project-page.css` name no story.
- [x] The built CSS is identical, and the prerendered HTML differs only in the order of the `modulepreload` links and in the class `work-told`.
- [x] `pnpm check`, and the browser tests of the project pages (`work`, `demo`, `pages`, `regressions`).

## Left out

- `model/page.ts` still validates the four kinds of content, and does not refuse a page with two of them: the second is ignored.
