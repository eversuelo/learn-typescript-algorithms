# 04 — Best Practices

Idiomatic, production-grade TypeScript: type safety, immutability, async correctness, the highest-value design patterns, and testing discipline.

Every lesson pairs a **❌ bad practice** (`code-smell.ts`) with a **✅ best practice** (the fixed implementation) so you can compare them side by side.

---

## 🗺️ Subtopics

| # | Topic | What you'll learn |
|---|-------|-------------------|
| 1 | [Type Safety](./type-safety/) | `unknown` over `any`, branded types, parsing at boundaries |
| 2 | [Immutability](./immutability/) | `readonly`, `as const`, pure update patterns |
| 3 | [Async Patterns](./async-patterns/) | Error handling, `Promise.all` vs `allSettled`, no floating promises, `AbortController` |
| 4 | [Design Patterns](./design-patterns/) | The 4 highest-value GoF patterns in idiomatic TS: Factory, Strategy, Adapter, Observer |
| 5 | [Testing Practices](./testing-practices/) | TDD (Red → Green → Refactor), AAA structure, fakes over mocks |

---

## 🔗 Where this connects

- [02-solid](../02-solid/) — the principles these practices implement day to day.
- [06-technical-debt](../06-technical-debt/) — testing practices become the safety net for refactoring legacy code.
