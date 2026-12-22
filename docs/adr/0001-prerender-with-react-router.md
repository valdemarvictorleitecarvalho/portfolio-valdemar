# 0001. Prerender the pages with React Router
Status: Accepted
Date: 2026-12-22

## Context

The site has one URL per language and per project page, and each one needs its own title, description and `hreflang`, since search engines and link previews read the HTML before any script runs. The content only changes when we deploy, so there is no need for a server at request time.

The stack was already decided as Vite, React 19 and React Router. However, a plain Vite SPA delivers an almost empty HTML, which would leave the name and the projects invisible without JavaScript.

## Decision

We use React Router 8 in framework mode with `ssr: false` and a `prerender` list, generating static HTML for every page and language during the build. The list comes from the project data and the enabled languages, therefore adding a project or a language does not require changing the routes.

## Alternatives considered

- **vite-react-ssg 0.9.3**: it was the example mentioned in the first brief. However, it asks for `react-router-dom` 6 as a peer dependency, which would hold us two major versions behind.
- **Plain SPA**: it is the simplest option, but it fails the requirement of a readable page without JavaScript.
- **Next.js or Astro**: both prerender well, but they would replace a stack that was already chosen, with no gain that React Router does not offer here.

## Consequences

- The router and the prerendering come from the same package, so there is one less dependency to keep aligned.
- The output is only static files, which makes it possible to move away from Vercel without rewriting anything.
- Components run in Node during the build, given this, any use of `window`, `localStorage` or the current time has to wait for the browser.
- An address outside the list is not generated, so the 404 page depends on the host configuration.
