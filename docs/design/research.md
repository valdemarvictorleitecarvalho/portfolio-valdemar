# Design research

Phase 1, 2026-12-22. Question to settle: **how does a technical-drawing hero with an ASCII portrait feel like Satellite and Transmission without copying either one?**

## Recommendation

One rule organises the page: **everything starts as a drawing and becomes real when you look at it**. The visitor lands on an ASCII portrait with the projects orbiting it as line drawings, behind and in front of the head. The pointer is a lens with a redline-red edge: over the face it shows a finer ASCII grid, over a project it shows the real screen, over the name it fills the outline.

Scrolling takes one project at a time out of the orbit, and a red pen line turns its drawing into the screen. The page ends on the first scene again, now fully built. The first static composition was rejected for looking like an ordinary landing page; the interactive prototype replaced it.

## What I found

| Finding | Who does it | How I know | For us |
| --- | --- | --- | --- |
| The pointer is a lens onto the real thing | Satellite (wireframe to colour), Transmission (ASCII to rendered flower) | Seen in screenshots | Do it, with finer ASCII inside. No photo is loaded, and it stays one material |
| Both need a hint to teach the lens ("Move to reveal", "Move to decode") | Satellite, Transmission | Measured, seen | Rest the lens over one eye from the start. It explains itself, on touch too |
| Objects orbit the subject, and text anchors bottom left | Satellite; Transmission for the text | Measured, seen | Do it with our own material: line drawings, a drafting centre line as the orbit, tilted the other way. Four of the eight taste sites use the centred headline with two buttons, which is the template look |
| Scroll turns one project at a time to the front | Satellite: 9.75 viewports for 8 projects, snapping every 900px | Measured | Keep the staging, drop the snapping. Four projects, one viewport each |
| ASCII decodes over 1.4s, caps pixel ratio at 2 and pauses off-screen | React Bits `ASCIIText` | Read in source | Same approach, 1.2s, on a 2D canvas instead of WebGL |
| Spacing scales agree from 4 to 64px | Carbon, Atlassian; Fluent uses a 4px base | Documented | Our scale is safe as decided |

## The two Oversight sections

**Satellite** ([page](https://supply.madebyoversight.com/sections/portfolio-satellite)). Light page with a cool blue-white gradient. A huge black name sits behind a black-and-white portrait, and eight tilted screens orbit it as grey wireframes. The pointer paints colour into them. On scroll the portrait fades and one screen at a time turns to face you, with its title bottom left. This supports our light-first choice.

**Transmission** ([preview](https://supply.madebyoversight.com/sections?preview=transmission)). Near-black page with a flower drawn in ASCII on a dot field. The pointer opens a circular lens with the rendered flower inside. Scrolling shrinks the cells, so the flower gains resolution. A small control switches between ASCII, binary and blocks.

| Measured at 1440×900 | Satellite | Transmission |
| --- | --- | --- |
| Side margin | 58px | 32px |
| Main text | 38px, line 1.05, tracking -0.065em | 124px, line 0.88, tracking -0.035em |
| Small text | 14 to 15px sans, 10px mono | 13px sans, 10 to 10.5px mono |
| Fonts | Manrope, Space Mono | Instrument Serif, IBM Plex Mono, Inter |
| Scroll length | 9.75 viewports | 4.2 viewports |
| Lens diameter | not measured | about 210 to 260px (from screenshots) |
| Interface motion | 180 to 210ms `ease`; 650ms `cubic-bezier(0.24, 0.5, 0.18, 1)` for large moves | 250 to 300ms `ease`; 1.4s fade |

## Values for this project

### Layout

- Spacing: `4 8 12 16 24 32 48 64 96 128`.
- Desktop, from 1024px: 12 columns, 24px gutter, 1200px maximum width. Each column is 78px.
- Tablet, from 640px: 12 columns, 24px gutter, 32px margin.
- Mobile: 4 columns, 16px gutter, 16px margin.
- Hero: full-bleed stage with a 48px margin (16px on mobile), portrait centred and bleeding off the bottom. The 1200px grid applies to the sections after the stage.
- Orbit: radius 43% of the width, flattened to 29%, tilted 8 degrees. One turn takes about 74 seconds and stops while a project is hovered. Twelve screens on desktop, eight on a narrow screen.
- Radius: 4px on controls, none on drawings and frames.

### Type

Archivo covers headline and body with one family: expanded and heavy for the name, normal width for reading. It is a plain grotesque, close to the Gothic sans-serif lettering of engineering drawings. Martian Mono had the widest range from light to dark glyphs of the six monospaced fonts tested, which is what gives the portrait contrast (densest glyph covers 35% of its cell; the others reach 23% to 31%). Both are open source, under the OFL.

| Role | Size | Line | Tracking | Style |
| --- | --- | --- | --- | --- |
| Name | fitted to the stage width | 0.8 | -0.045em | Archivo 700, width 125, outlined |
| Project title | `clamp(44px, 5vw, 72px)` | 0.98 | -0.035em | Archivo 600, width 112 |
| Section | 48px, 32px on mobile | 1.05 | -0.025em | Archivo 600, width 112 |
| Heading | 32px, 24px on mobile | 1.15 | -0.02em | Archivo 600 |
| Lead | 20px | 1.5 | 0 | Archivo 400 |
| Body | 16px | 1.5 | 0 | Archivo 400, 68 characters at most |
| Small | 14px | 1.45 | 0 | Archivo 500 |
| Data | 12px | 16px | 0 | Martian Mono 400, width 75 |

Martian Mono is only for the portrait, code and real build data. It is not a decoration for labels. Subset to Latin, the four files total 51 KB: body 18.1, heading 10.9, name 10.7, mono 11.6. The mono has the accents of Portuguese and Spanish, because the years are written with words such as COMPUTAÇÃO. Neither font has `⌘`, so it is an SVG icon.

### Colour

Contrast is measured against `paper`.

| Token | Light | Contrast | Dark | Contrast | Use |
| --- | --- | --- | --- | --- | --- |
| `paper` | `#F5F7F9` | | `#0F1620` | | Page |
| `sheet` | `#FFFFFF` | | `#16202C` | | Raised surfaces |
| `ink` | `#121A26` | 16.3 | `#E6ECF2` | 15.3 | Text, portrait |
| `muted` | `#56616E` | 5.9 | `#9DACBB` | 7.8 | Secondary text |
| `control` | `#7C8794` | 3.4 | `#6C7D8F` | 4.3 | Control borders |
| `line` | `#C9D1DA` | 1.4 | `#334252` | 1.8 | Decorative lines only |
| `grid` | `#E3E8ED` | 1.2 | `#1C2734` | 1.2 | Background grid only |
| `redline` | `#C4122F` | 5.6 | `#FF6B6B` | 6.6 | Lens edge, current item, annotations |

Redline marks the one thing to look at. It is never a button fill or a background.

### Portrait

- Bust crop. 128 columns for the face and 336 for the lens; 88 for the face on a phone, with the same lens.
- 15 density steps, 4 bits per cell. A 112-column grid compressed to 1.5 KB and a 291-column one to 10.7 KB. The lens grid loads after the first paint.
- A click retypes the face with real commit messages, where weight and opacity carry the tone. A second click brings the ASCII back.
- The background is removed by colour, which also removes the wall shadow in the current photo.
- Light theme: dark areas get dense glyphs. Dark theme: light areas do, with a faint minimum so the hair keeps its shape.
- The current photo works. Its frontal light leaves the right side of the face weak in the light theme, so side light is worth it in the new one.

### Motion

| Moment | Duration | Easing | Notes |
| --- | --- | --- | --- |
| Portrait assembles | 1200ms | per cell, random order | Once per visit. Glyphs change 18 times a second, not every frame |
| Hero text | none | | Readable at first paint, which protects LCP |
| Lens follows the pointer | 80ms time constant | exponential | Same feel at any frame rate |
| Lens returns to rest | 400ms | `cubic-bezier(0.77, 0, 0.175, 1)` | After the pointer leaves |
| Drawing becomes screen | tied to scroll | linear | Red pen line, revealed with `clip-path` |
| Face retyped on click | 900ms | outward from the click | Glyphs scramble at the edge |
| Link to a project | 900ms | `t³(6t² - 15t + 10)` | Straight from the orbit to its place, without the projects in between |
| Theme change | 620ms | `cubic-bezier(0.77, 0, 0.175, 1)` | A circle opens from the button |
| Card to project page | 350ms | `cubic-bezier(0.77, 0, 0.175, 1)` | Shared element |
| Menu | 180ms in, 120ms out | `cubic-bezier(0.23, 1, 0.32, 1)` | From its button |
| Press, hover | 120ms, 160ms | same, `ease` | Scale 0.97 on press |
| Command palette | none | | Keyboard action |

Reduced motion: the portrait is static and complete, projects are a plain list, and page changes are instant.

### Build information

No boxes or badges. One sentence is lettered along the orbit, like a note on a drawing: "This page was built from commit 7168889 on December 22, 2026. It is 2:55 PM in Campina Grande." The build fills in the commit and date, the browser fills in the time. A test count joins the sentence once there are tests.

### Icons and flags

**Phosphor**, compared side by side with Remix Icon, Tabler and Iconoir on ten icons. It has square corners that suit a technical drawing, and light and regular weights that work like thin and thick drawing lines. It has all ten icons and an MIT licence. Remix Icon was a close second: its licence allows this use, but its line style has a single, heavier weight. Flags stay with `country-flag-icons`.

### Keyboard

- **Language menu:** [APG menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), navigation variant, because each language is a link. Enter or Space opens it and focuses the first item.
- **Palette:** [APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with a listbox. Focus stays in the input, arrows move `aria-activedescendant`, Enter runs, Escape closes.

## The parts after the first scene

Second research, 2026-12-23. Question: **why does the page look generated once the first scene ends?** Because each part went back to the same mould. What the audit found, and what replaced it:

| What looked generated | Where it was | What is there now |
| --- | --- | --- |
| Title, sentence and box, in every part | How I work, Experience, the page about the site | One large object in each part, and none begins like another |
| Panels with a border and a dark button | How I work | Code on the page itself, corrected by the pen. A control is a word underlined in red |
| Rows of a resume between hairlines | Experience | Time written with the names of what filled it, to scale |
| A small diagram of distances | In the field | Brazil written with the letters of its states |
| Three equal columns, and a table of scores | The page about the site | The first screen taken apart, and the scores as a sentence |
| Arrows after links, pills | Everywhere | Plain words |
| Phrases that balance two halves | Titles | Phrases that say one thing |

What the references have in common: [rauno.me](https://rauno.me) and [ciechanow.ski](https://ciechanow.ski) give each part one object that can be handled, and let the text be short because the object explains. Avoided on purpose: the set of engineering drawings, with numbered sheets, title blocks, blueprint paper and a crosshair as the pointer, which other portfolios already use. Mobbin needs an account, and Spotted in Prod, Igloo Inc. and US Graphics did not load well enough to judge.

## Skip

- **Transmission's palette and serif.** Near-black, acid green and one italic phrase is a very common generated look.
- **Scroll snapping.** It takes control from someone who is skimming, which is what a recruiter does.
- **Ten viewports of scroll.** Selected work must be reachable in one or two gestures.
- **WebGL.** The portrait has about 4,500 visible cells, and a still face is drawn from a cached bitmap.
- **Mono uppercase labels everywhere.** Both sections do it, and so do most templates.
- **Drawing props with no data behind them**, such as fake scales, zones or part numbers.
- **Boxes with commit, tests and location.** They read as generated filler.

## Couldn't check

- **Oversight source code.** Satellite is paid and Transmission needs an account. Only the public previews and their computed styles were used. No code was copied.
- **Transmission's last frame.** Its text ("Decoded.") was read, not seen.
- **Frame rates.** The previews ran on software rendering.
- **Apple HIG and Material 3.** Neither page returned content.
- **spottedinprod.com** timed out.
- **A source for "redline" in drafting.** The name comes from general knowledge.

## Sources

[Carbon spacing](https://carbondesignsystem.com/elements/spacing/overview/), [Fluent 2 layout](https://fluent2.microsoft.design/layout), [Atlassian spacing](https://atlassian.design/foundations/spacing), [Ant Design grid](https://ant.design/components/grid), [React Bits ASCIIText](https://github.com/DavidHDev/react-bits/blob/main/src/content/TextAnimations/ASCIIText/ASCIIText.jsx), [Engineering drawing](https://en.wikipedia.org/wiki/Engineering_drawing). Taste sites measured: AffectUI, Refero, Scrolltide, Footer, Mobbin, CTA Gallery, React Bits, Inspora.

## Prototype results

Interactive prototype, kept local because it shows project screens. Automated checks passed for dragging, clicking the face, opening a project, theme, language by keyboard, persistence, copying the email and reduced motion. Scrolling held 60 fps on desktop and on a phone-sized screen with the CPU slowed 4 times. A real phone has not been tested.

It needs two changes to the rules: CSS perspective for the orbit (still no WebGL or Three.js), and `clip-path` for the lens and the pen line.
