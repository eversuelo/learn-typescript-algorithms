# Immutability — `readonly`, `as const`, Pure Update Patterns

> "Shared mutable state is the root of all evil." — functional programming folklore

---

## 📖 What is Immutability?

Immutability means **values never change after creation** — updates produce *new* values instead of editing existing ones. TypeScript gives you compile-time enforcement:

- `readonly` properties and `readonly T[]` / `ReadonlyArray<T>` parameters
- `Readonly<T>` to freeze a whole object type at a function boundary
- `as const` for deeply-readonly literals with precise (literal) types
- Pure update patterns: spread (`{ ...obj, total: 180 }`, `[...arr]`), and on ES2023+ the non-mutating array methods `toSorted` / `toSpliced` / `toReversed` instead of `sort` / `splice` / `reverse`

---

## ❓ Why it matters

When a function mutates its input, the caller's data changes **behind its back**. Because objects and arrays are passed by reference, *every other holder of that reference* — the "aliases" — sees the change too. These **aliasing bugs** are brutal to debug: the corruption shows up far from the code that caused it, and the innocent-looking culprit is a function that claimed to just *read* the data (like a report that secretly `sort()`s your array).

Immutable data is also trivially safe to share, cache, memoize, and compare (`oldState !== newState` is enough to detect change — this is how React works).

---

## ✏️ How to apply

1. **Accept the weakest type you need**: `readonly number[]` instead of `number[]`, `Readonly<Invoice>` instead of `Invoice`. Mutation then fails to compile.
2. **Return new values**: spread objects (`{ ...invoice, total }`) and copy arrays before sorting (`[...scores].sort()` or `scores.toSorted()` on ES2023+).
3. **Know the mutators**: `sort`, `splice`, `reverse`, `push`, `pop`, `shift` all edit in place — keep them off shared data.
4. Use `as const` for config/constant tables — you get readonly *and* literal union types for free.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) — a "read-only" report that mutates its input:

```typescript
function topThreeScoresSmell(scores: number[]): number[] {
  return scores.sort((a, b) => b - a).slice(0, 3); // sort() mutates `scores`!
}
topThreeScoresSmell(weeklyScores);
// weeklyScores is now reordered — every alias of it is silently broken
```

---

## ✅ Best Practice

[`immutability.ts`](./immutability.ts) — readonly boundaries + pure updates:

```typescript
function topThreeScores(scores: readonly number[]): number[] {
  return [...scores].sort((a, b) => b - a).slice(0, 3); // sort a COPY
}
function applyDiscount(invoice: Readonly<Invoice>, percent: number): Invoice {
  return { ...invoice, total: invoice.total * (1 - percent / 100) };
}
```

[`immutability.test.ts`](./immutability.test.ts) **proves** it: the smell's input array ends up reordered and the smell returns the *same* invoice object it was given; the fixed versions leave their inputs byte-for-byte intact.

---

## ▶️ How to Run

```bash
npm run example -- 04-best-practices/immutability/code-smell.ts
npm run example -- 04-best-practices/immutability/immutability.ts
npm test    # runs immutability.test.ts (mutation proof)
```

---

## 📚 Further Reading

- TypeScript Handbook — [`readonly` and `as const`](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- MDN — [Array copying methods vs mutating methods](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#copying_methods_and_mutating_methods)
- Effective TypeScript (Dan Vanderkam) — Item 14: "Use readonly to Avoid Errors Associated with Mutation"
