# 📚 Bibliography

The books and resources behind each section, with a one-line reason to read each.

## 01 — Clean Code

- **Robert C. Martin — _Clean Code_** — the canonical reference for naming, functions, comments, and error handling; most of section 01 is TypeScript-flavored Clean Code.
- **David Thomas & Andrew Hunt — _The Pragmatic Programmer_ (20th Anniversary Edition)** — the source of the real DRY definition (duplication of *knowledge*, not of text) and the boy-scout mindset.

## 02 — SOLID

- **Robert C. Martin — _Agile Software Development: Principles, Patterns, and Practices_** — where the five SOLID principles were first collected and explained in depth.
- **Robert C. Martin — _Clean Architecture_** — re-presents SOLID at component and architecture scale.

## 03 — Advanced TypeScript

- **Dan Vanderkam — _Effective TypeScript_ (2nd Edition)** — 80+ concrete items on using the type system well; the best single book on real-world TypeScript.
- **[The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)** — the official, always-current reference for every feature in this section (generics, narrowing, decorators, declaration files).
- **[TypeScript Release Notes](https://www.typescriptlang.org/docs/handbook/release-notes/overview.html)** — each version's notes are short masterclasses on new type-system features.

## 04 — Best Practices

- **Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides (GoF) — _Design Patterns_** — the original catalog; section 04 translates the four highest-value patterns into idiomatic TypeScript.
- **John Ousterhout — _A Philosophy of Software Design_** — deep modules, information hiding, and why "shallow" abstractions are a smell; the best modern counterweight to pattern overuse.
- **Kent Beck — _Test-Driven Development: By Example_** — the Red → Green → Refactor loop taught in testing-practices, from its inventor.

## 05 — Upgrade Projects

- **[TypeScript Migration Guides](https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html)** — the official JS→TS migration playbook (`allowJs`, `checkJs`, incremental adoption).
- **[Node.js ESM documentation](https://nodejs.org/api/esm.html)** — the authoritative reference for the CJS→ESM rules taught in esm-migration.
- **[semver.org](https://semver.org/)** — the contract behind every dependency upgrade decision.

## 06 — Technical Debt

- **Martin Fowler — _Refactoring_ (2nd Edition, JavaScript examples)** — the smell catalog and the named refactorings used throughout section 06.
- **Michael Feathers — _Working Effectively with Legacy Code_** — characterization tests, seams, and the definition "legacy code is code without tests".
- **Kent Beck — _Tidy First?_** — small, safe structural changes and when to make them; the economic argument for paying debt incrementally.
- **Martin Fowler — [Technical Debt Quadrant](https://martinfowler.com/bliki/TechnicalDebtQuadrant.html)** — the deliberate/inadvertent × prudent/reckless model used in measuring-debt.
