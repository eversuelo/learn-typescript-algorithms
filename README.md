# Advanced TypeScript & Software Design

A structured learning path for advanced JavaScript/TypeScript: clean code, SOLID, the TypeScript language in depth, production best practices, project upgrades, and paying down technical debt.

**The core idea:** every lesson shows a **❌ bad practice** next to its **✅ best practice**, as runnable code you can compare, execute, and test.

---

## 🗺️ Learning Path

| # | Topic | Description |
|---|-------|-------------|
| 01 | [Clean Code](./01-clean-code/) | Naming, functions, comments, error handling, DRY |
| 02 | [SOLID](./02-solid/) | The five SOLID design principles with examples and tests |
| 03 | [Advanced TypeScript](./03-advanced-typescript/) | Generics, type operators, decorators, narrowing, declarations, JS interop |
| 04 | [Best Practices](./04-best-practices/) | Type safety, immutability, async patterns, design patterns, testing |
| 05 | [Upgrade Projects](./05-upgrade-projects/) | JS→TS migration, TS version upgrades, ESM migration, dependencies, codemods |
| 06 | [Technical Debt](./06-technical-debt/) | Identifying smells, measuring debt, characterization tests, strangler fig, boy scout rule |

---

## 📐 How each lesson is structured

```
<section>/<subtopic>/
├── README.md            # What / Why / How
├── code-smell.ts        # ❌ the bad practice (it compiles — smells are design problems)
├── <subtopic>.ts        # ✅ the best practice, runnable
└── <subtopic>.test.ts   # proof it works (where it adds value)
```

Read the README first, then study the smell, then the fix — and run both.

---

## 🛠️ Setup & Running Examples

```bash
# One-time setup
npm install

# Run any example file
npm run example -- 02-solid/SRP/single-responsibility.ts

# Typecheck every example (strict mode)
npm run typecheck

# Run all tests
npm test

# Everything at once
npm run check
```

Each section also has its own `package.json`, so you can run commands from inside any section folder:

```bash
cd 02-solid
npm test                                          # only this section's tests
npm run example -- SRP/single-responsibility.ts   # paths relative to the section
```

> Tests use [Vitest](https://vitest.dev/) — native ESM + TypeScript with zero config, and a Jest-compatible API (Jest is still common in legacy codebases; everything you learn here transfers).

---

## 📚 Bibliography

See [Bibliography.md](./Bibliography.md) for the books and resources behind each section.
