# 0003. Serve each language without i18next
Status: Accepted
Date: 2026-12-22

## Context

The first brief chose i18next with react-i18next and the browser language detector. After that, the spec gave each language its own URL and every page became static HTML, so the language of a page is already known when it is built.

React and React Router take 112 KB of the 150 KB (gzip) allowed on the first load. We measured the i18next stack before adopting it, and it adds 20.5 KB, which is more than half of what is left, before the stage even exists.

## Decision

The messages of each language are typed TypeScript objects read by the route loader during the build, and each page receives only its own language inside the HTML. English defines the keys, therefore a missing key in another language does not compile and the build stops. A small script in the document head sends the first visit to `/` to the browser language or to the saved choice.

## Alternatives considered

- **i18next**: it is mature and handles plurals, interpolation and loading on demand. However, most of what it does (detecting, loading and switching in the browser) does not happen in this site, since changing the language is only following a link.
- **Paraglide or Lingui**: both compile the messages and are light, but they would add a build step to solve what TypeScript already checks for us.

## Consequences

- No translation code or text is downloaded, and the page is complete without JavaScript.
- Adding a language means one messages file and one entry in `src/config/locales.ts`, besides the text of the projects.
- Plurals would need `Intl.PluralRules` by hand, so if the site ever gets a lot of dynamic text, this decision should be reviewed.
