# 01 — Clean Code

The foundations of readable, maintainable TypeScript: how to name things, shape functions, write (or avoid) comments, handle errors, and decide when duplication is — and is not — a problem.

Every lesson pairs a **❌ bad practice** (`code-smell.ts`) with a **✅ best practice** (the fixed implementation) so you can compare them side by side.

---

## 🗺️ Subtopics

| # | Topic | What you'll learn |
|---|-------|-------------------|
| 1 | [Naming](./naming/) | Intention-revealing names, no abbreviations or Hungarian notation, searchable names, one word per concept |
| 2 | [Functions](./functions/) | Small functions that do one thing, max ~3 params (options object), no boolean flags, command–query separation |
| 3 | [Comments](./comments/) | Comments as a failure to express intent in code; good WHY comments, TSDoc, and warnings vs noise and dead code |
| 4 | [Error Handling](./error-handling/) | Custom `Error` subclasses, never swallowing errors, exhaustive `never` checks, the `Result<T, E>` pattern |
| 5 | [DRY](./dry/) | Knowledge duplication vs incidental duplication — when DRY is wrong — and extracting shared logic with generics |

---

## 🔗 Where this connects

- [02-solid](../02-solid/) builds on these foundations: clean classes are the unit SOLID principles operate on.
- [03-advanced-typescript](../03-advanced-typescript/) gives you the type-system tools (discriminated unions, generics) that power the error-handling and DRY lessons here.
