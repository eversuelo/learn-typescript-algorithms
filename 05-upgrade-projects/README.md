# 05 — Upgrade Projects

How to upgrade and migrate real projects without breaking them: JavaScript → TypeScript, CommonJS → ESM, TypeScript version bumps, dependency upgrades, and automated rewrites.

Lessons here use **before/after** comparisons: the `❌` starting point and the `✅` migrated result, plus the exact steps between them.

---

## 🗺️ Subtopics

| # | Topic | What you'll learn |
|---|-------|-------------------|
| 1 | [JS → TS Incremental](./js-to-ts-incremental/) | `allowJs`/`checkJs`, file-by-file migration order, the `any`-quarantine strategy |
| 2 | [TS Version Migration](./ts-version-migration/) | Upgrading TypeScript itself; the strictness ratchet — enabling `strict` flags one at a time |
| 3 | [ESM Migration](./esm-migration/) | CommonJS → ESM: `nodenext`, file extensions in imports, `exports` field, dual-package hazards |
| 4 | [Dependency Upgrades](./dependency-upgrades/) | `npm outdated`, semver, lockfile discipline, `@types/*` alignment, one-upgrade-per-PR |
| 5 | [Codemods](./codemods/) | Automated rewrites with `ts-morph` — a runnable codemod script |

---

## 🔗 Where this connects

- [03-advanced-typescript/js-interop](../03-advanced-typescript/js-interop/) — the language features that make incremental migration possible.
- [06-technical-debt](../06-technical-debt/) — every upgrade is a planned payment of technical debt.
