# JS Interop

> TypeScript and JavaScript can live in **one** codebase — and that's not a compromise, it's **the core mechanism for paying technical debt** in legacy JS projects: migrate file by file, with the compiler watching the whole time.

---

## 📖 What is JS Interop?

TypeScript was designed to coexist with JavaScript, and gives you a **ladder of gradually increasing safety** — each rung pays a bit more debt without a big-bang rewrite:

| Rung | Tool | What it does |
|------|------|--------------|
| 1 | `allowJs` (tsconfig) | Lets `.js` files participate in the compilation, so TS files can import them. No checking yet. |
| 2 | `checkJs` (tsconfig) or `// @ts-check` (per file) | The compiler **type-checks the JavaScript** using inference + JSDoc. `// @ts-check` opts in one file at a time — perfect for incremental adoption. |
| 3 | JSDoc annotations (`@param`, `@returns`, `@typedef`, `@type`) | Real type annotations inside comments — full checking **without renaming a single file to `.ts`**. |
| 4 | Hand-written `.d.ts` | Full types for a JS module you don't want to touch at all (frozen vendor code, another team's module). TS consumers get complete safety. |
| 5 | Rename to `.ts` | The final rung — by now the types already exist (rungs 3–4), so the rename is mechanical. |

This subtopic's files map to the rungs:

- [`legacy-untyped.example.js`](./legacy-untyped.example.js) — rung 0: the mess as found, with 5 hidden bugs. (`*.example.js` files are **excluded from this repo's typecheck on purpose** — they simulate the code TS isn't watching yet.)
- [`legacy-checked.example.js`](./legacy-checked.example.js) — rungs 2–3: the *same* `.js` file with `// @ts-check` + JSDoc; the header lists the exact compiler error each bug produced.
- [`legacy-untyped.d.ts`](./legacy-untyped.d.ts) — rung 4: hand-written declarations, including an honest type for the legacy wart (`number | 'FREE'`).
- [`js-interop.ts`](./js-interop.ts) — the TS side: consumes the declared types and **quarantines the wart behind an adapter** so new code never sees it.

---

## ❓ Why it matters

Legacy JavaScript codebases are where technical debt lives: renamed fields still read under their old names, typo'd properties that silently no-op, functions that usually return a number but sometimes a string. A full rewrite is how migrations die. Interop is how they succeed: every rung of the ladder is **shippable** — the codebase keeps working after each step, and the compiler's coverage grows file by file.

This is exactly the strategy applied at scale in [05-upgrade-projects/js-to-ts-incremental](../../05-upgrade-projects/js-to-ts-incremental/), and the debt-payment framing is developed in [06-technical-debt](../../06-technical-debt/).

---

## ✏️ How to apply

1. **Turn on `allowJs`** so `.ts` and `.js` compile together (add `checkJs: true` when you're ready to check *all* JS, or use per-file `// @ts-check` first).
2. **Pick the file you touch most**, add `// @ts-check`, and fix what surfaces. Add JSDoc `@typedef`/`@param` until it's clean.
3. **For files you can't touch**, write a sibling `.d.ts` — type only what you actually use, and be *honest* about warts (`number | 'FREE'`, not `number`).
4. **Quarantine warts behind adapters** in TS: normalize the legacy weirdness at one boundary so new code builds on a clean API.
5. **Rename to `.ts`** when a file's types are complete — the rename becomes a no-op.

---

## 🚩 Code Smell Example

[`legacy-untyped.example.js`](./legacy-untyped.example.js) is the "before" picture — it runs, and it's wrong:

```javascript
total += item.weight * item.qty;                  // qty is sometimes the string "2"
if (cart.shipingMethod === 'expres') { ... }      // two typos, silently never true
if (cart.discount) { ... }                        // field renamed years ago: dead code
if (total === 0) return 'FREE';                   // callers expect a number
return order.address.line2.trim();                // line2 may not exist: TypeError
```

**Problem:** five real bugs, zero errors, zero warnings — because nothing is watching this file.

---

## ✅ Best Practice

[`legacy-checked.example.js`](./legacy-checked.example.js) — two comment lines turn the compiler on, and all five bugs surface **in a file that is still plain JavaScript**:

```javascript
// @ts-check
/** @param {Cart} cart  @param {{ zone: 'domestic' | 'international' }} destination
    @returns {number} */
export function calculateShipping(cart, destination) { ... }
```

[`legacy-untyped.d.ts`](./legacy-untyped.d.ts) + [`js-interop.ts`](./js-interop.ts) — declare once, adapt once:

```typescript
// legacy-untyped.d.ts — honest about the wart:
export function calculateShipping(cart: Cart, destination: Destination): number | 'FREE';

// js-interop.ts — quarantine it at ONE boundary:
export function getShippingCost(cart: Cart, destination: Destination): number {
  const result = legacyCalculateShipping(cart, destination);
  return result === 'FREE' ? 0 : result;   // new code never sees 'FREE'
}
```

> **Note:** `js-interop.ts` uses `import type` from the ambient module and inlines a small, identically-typed stand-in so it can run standalone — the real `.js` is excluded from the typecheck by the `*.example.js` rule (and ambient modules can't use relative names). In a real project you'd import the `.js` directly with a sibling `.d.ts`.

---

## ▶️ How to Run

```bash
# The legacy mess (runs fine — that's the scary part)
node 03-advanced-typescript/js-interop/legacy-untyped.example.js

# The checked version (same file + @ts-check & JSDoc, bugs fixed)
node 03-advanced-typescript/js-interop/legacy-checked.example.js

# The TypeScript side consuming the typed view
npm run example -- 03-advanced-typescript/js-interop/js-interop.ts
```

Tip: open `legacy-untyped.example.js` in your editor and add `// @ts-check` as line 1 — watch the five squiggles appear live.

---

## 📚 Further Reading

- TypeScript Handbook — [JS Projects Utilizing TypeScript](https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html)
- TypeScript Handbook — [Type Checking JavaScript Files](https://www.typescriptlang.org/docs/handbook/type-checking-javascript-files.html)
- TypeScript Handbook — [JSDoc Reference](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html)
- TypeScript Handbook — [Migrating from JavaScript](https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html)
- This repo — [05-upgrade-projects/js-to-ts-incremental](../../05-upgrade-projects/js-to-ts-incremental/) · [06-technical-debt](../../06-technical-debt/)
