# JS → TS Incremental Migration

> You don't migrate a codebase to TypeScript in one heroic weekend. You migrate it **one file per PR**, with the compiler watching the whole time.

---

## 📖 What & Why

TypeScript was designed for **gradual adoption**: `.js` and `.ts` files can live in the same project, typecheck together, and import each other. That means you never need a "big bang" rewrite branch that drifts for weeks and merges with conflicts.

Why incremental beats big-bang:

- **The app keeps shipping.** Every intermediate state compiles and runs.
- **Bugs surface early.** Each migrated file gets the compiler's eyes immediately — see the string-concatenation bug below, which the *first* type annotation exposed.
- **Reviews stay reviewable.** A one-file rename + annotations is a 15-minute review. A 400-file rewrite is a rubber stamp.

This lesson covers the *process*; the language mechanics (`allowJs`, JSDoc types, declaration files) live in [03-advanced-typescript/js-interop](../../03-advanced-typescript/js-interop/). The "why bother" economics live in [06-technical-debt](../../06-technical-debt/) — an untyped codebase is unpaid debt with compounding interest.

---

## 🗺️ Migration Playbook

1. **Turn on `allowJs` + `checkJs`** in `tsconfig.json`. Nothing is renamed yet — TypeScript simply starts *reading* your JavaScript:

   ```jsonc
   {
     "compilerOptions": {
       "allowJs": true,   // .js files participate in the program
       "checkJs": false,  // ...but aren't type-checked yet (opt-in per file)
       "noEmit": true     // your bundler keeps building; tsc only checks
     }
   }
   ```

2. **Add `// @ts-check` to hot files first.** With `checkJs: false`, a `// @ts-check` comment at the top of a `.js` file opts *that file* into checking. Start with the files that change most often (`git log --format= --name-only | sort | uniq -c | sort -rn | head`) — that's where new bugs are born.

3. **Map the dependency graph and migrate leaf modules first, entry points last.** A *leaf* module imports nothing (or only `node_modules`). Migrating leaves first means every file you convert only ever imports already-typed code — types flow *upward* and you never depend on untyped neighbors:

   ```text
   utils.js  →  cart.js  →  checkout.js  →  index.js
   (1st)        (2nd)        (3rd)           (last)
   ```

4. **Quarantine your `any`s in one visible place.** While migrating you *will* hit shapes you can't type yet (untyped vendor SDKs, weird globals). Don't scatter `any` through the code — collect them in a single `quarantine.d.ts`:

   ```typescript
   // quarantine.d.ts — every `any` we owe. Shrink this file; never grow it.
   declare module "legacy-payment-sdk" {
     const sdk: any; // TODO(#412): type after SDK v3 upgrade
     export default sdk;
   }
   interface Window {
     __APP_STATE__: any; // TODO(#413): model the bootstrap state
   }
   ```

   Now the debt is **visible, countable, and shrinkable** — a 40-line file you burn down, not 200 invisible `any`s.

5. **Rename `.js` → `.ts`, one file per PR.** Use `git mv` so history follows the file. Fix the errors the compiler raises — *those errors are the latent bugs you came for*. Resist drive-by refactoring: rename + annotate only.

6. **Ratchet, never loosen.** Once a directory is fully `.ts`, forbid regressions: flip `checkJs: true` project-wide, and when the last `.js` dies, remove `allowJs` entirely. Then continue with the [strictness ratchet](../ts-version-migration/).

---

## 🚩 Before

[`before-cart.example.js`](./before-cart.example.js) — the untyped legacy cart. It contains a **hidden type bug**: the price comes from an HTML form, so it's the string `"49.99"`, and this line *concatenates* instead of adds:

```javascript
total = total + cart[i].price; // 0 + "49.99" -> "049.99" -> "049.9919.99"
```

The program runs without a single error and prints `Total: $049.9919.99`. No test on `addItem` would catch it; only the combination string-input + this line explodes.

> Note: the file is named `*.example.js` so this repo's tsconfig excludes it on purpose — in your real project it would be a plain `.js` file.

## ✅ After

[`after-cart.ts`](./after-cart.ts) — the migrated module. The moment `CartItem.price` was declared `number`, the compiler rejected passing the form string, which **surfaced the bug at the exact line** (line 30, inside `cartTotal`):

```typescript
total = total + item.price; // item.price is now guaranteed `number`
```

The fix is a boundary parser — strings are converted once, at the edge:

```typescript
function parsePrice(raw: string): number {
  const parsed = Number.parseFloat(raw);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw new Error(`Invalid price received from form: "${raw}"`);
  }
  return parsed;
}
```

Output is now `Total: $69.98`.

---

## ⚠️ Pitfalls

- **Renaming everything at once and adding `any` to silence errors.** You get `.ts` extensions and zero safety — the worst of both worlds. One file per PR, real types.
- **Migrating entry points first.** Your typed `index.ts` then imports five untyped modules and everything it touches is implicitly `any`. Leaves first.
- **Scattered `any` instead of the quarantine file.** `grep -r ": any"` returning 200 hits across 80 files is debt nobody can see or plan. One `quarantine.d.ts` with TODO + ticket numbers is debt you can burn down.
- **Refactoring while migrating.** A PR that renames, retypes, *and* restructures is unreviewable — and if behavior changes, you can't tell whether the migration or the refactor broke it.
- **Forgetting the ratchet.** If `checkJs` never becomes `true` project-wide, new untyped `.js` files keep appearing faster than you migrate old ones.

---

## ▶️ How to Run

```bash
# The migrated, fixed version (prints Total: $69.98)
npm run example -- 05-upgrade-projects/js-to-ts-incremental/after-cart.ts

# The legacy buggy version (prints Total: $049.9919.99) — plain Node, it's untyped JS
node 05-upgrade-projects/js-to-ts-incremental/before-cart.example.js
```

---

## 📚 Further Reading

- TypeScript Handbook — [JS Projects Utilizing TypeScript](https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html)
- TypeScript Handbook — [Migrating from JavaScript](https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html)
- [03-advanced-typescript/js-interop](../../03-advanced-typescript/js-interop/) — `allowJs`, JSDoc types, and `.d.ts` mechanics
- [06-technical-debt](../../06-technical-debt/) — framing an untyped codebase as quantifiable debt
