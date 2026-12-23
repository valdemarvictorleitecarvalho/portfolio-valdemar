# 0002. Draw the stage without animation libraries
Status: Accepted
Date: 2026-12-22

## Context

The first screen has an ASCII portrait with around 4,500 visible characters, eight sheets in orbit and a lens that crosses all of them, and everything follows the pointer and the scroll at the same time. The initial JavaScript is limited to 150 KB (gzip), and the first brief suggested Motion as the main animation library and Lenis for smooth scrolling.

Before deciding, we built an interactive prototype using only a 2D canvas, CSS perspective and one animation loop. In it, scrolling stayed around 60 fps on desktop and also on a phone-sized screen with the CPU slowed 4 times.

## Decision

The portrait is drawn on a 2D canvas, the sheets are HTML elements positioned with CSS perspective, and a single `requestAnimationFrame` loop updates both. The scroll position goes through a pure function that returns the scene, so the behaviour can be tested without a browser. We do not install Motion, Lenis or Three.js in v1.

## Alternatives considered

- **Motion**: it is a good fit for component transitions. However, the stage is one continuous scene in which every element depends on the same lens, so the library would only add weight. Page transitions use the browser View Transitions, which React Router already supports.
- **Lenis**: it smooths the scroll, but it also takes control from a visitor who is skimming, which is what a recruiter usually does.
- **Three.js**: it would allow curved sheets, but it costs more to download and to run, besides taking the projects out of the HTML, where the keyboard and the screen readers can reach them.

## Consequences

- There is less JavaScript to download, and the projects remain real links.
- The loop, the easing and the pause when the stage leaves the screen are our responsibility, therefore they need tests.
- The sheets stay flat, since CSS does not bend an element.
- While thousands of characters move at once, they are written as pixels into one image (`dust.ts`), because one canvas call for each took most of the frame. The finished face still uses the canvas, so it looks the same. In a browser that does not let a page read its canvas, everything goes back to the calls.
- The measurement used an emulated phone, so it still has to be confirmed on a real one before launch. If a later slice needs Motion, it can be added for that slice only.
