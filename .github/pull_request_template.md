<!-- Title: type(scope): description -->

## 🎯 Context & Objective

<!-- What was wrong or missing, and what this PR changes for whoever visits the site. -->

## 🏗️ Technical Implementation

<!-- The decisions that are not obvious from the diff, and what was left out. -->

## 🧪 TDD & Quality Assurance

- [ ] I wrote failing tests first (TDD) before implementing the logic.
- [ ] `pnpm verify` passes locally.
- [ ] Browser tests have been added or updated (if applicable), and a new spec or feature is in `scripts/affected.ts`.
- [ ] I have verified edge cases and handled potential errors.

<!-- What was run and what it said. Say what was not verified. -->

## 👣 Reviewer Instructions

1.
2.
3.

> **⚠️ MERGE STRATEGY:** use **Rebase and merge**, so each commit keeps its own message and `main` stays linear. Merge only with `CI passed` green.

## ✅ Pre-Merge Checklist

- [ ] My PR title and commits follow the `type(scope): description` format.
- [ ] Features talk only through their `index.ts`, and `shared` and `config` know no feature.
- [ ] Only design tokens are used, and only `transform`, `opacity` and `clip-path` are animated.
- [ ] TSDoc on the exported symbols.
- [ ] Nothing private is published: no VTEX code, secrets, phone numbers or real user data.
- [ ] Generated files and measured numbers come from their scripts, never written by hand.
- [ ] New or changed copy was reviewed in the three languages.
- [ ] I have removed all unnecessary `console.log` and debugging artifacts.
