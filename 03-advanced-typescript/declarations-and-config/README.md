# Declarations & Config

> `.d.ts` files are how TypeScript describes code it didn't compile — and `tsconfig.json` decides how hard it tries to protect you.

---

## 📖 What are Declaration Files?

A **`.d.ts` (declaration) file** contains *only* type information — no runtime code is ever generated from it. They exist so the compiler can type-check code it never compiled:

- **Library declarations** — every typed npm package ships `.d.ts` files (or gets them from [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) as `@types/...`).
- **Ambient modules** — `declare module 'legacy-lib' { ... }` tells the compiler what an *untyped* package exports ([`legacy-lib.d.ts`](./legacy-lib.d.ts) does exactly this).
- **Declaration merging** — declaring the same `interface` twice produces **one merged interface**. This is why interfaces (not type aliases) power extensible APIs: each plugin can contribute fields.
- **Module augmentation** — `declare module 'legacy-lib' { interface LegacyOptions { retries?: number } }` *inside your own module* patches a library's types from the outside, instead of forking its declaration file.

## 📖 What does `tsconfig.json` really do?

A guided tour of the flags that matter most (✔ = enabled in this repo's [`tsconfig.json`](../../tsconfig.json)):

| Flag | What it *really* does |
|------|----------------------|
| `strict` ✔ | Umbrella switch for the whole strict family below. Always start here. |
| ↳ `strictNullChecks` | `null`/`undefined` stop being assignable to everything — the single biggest crash-prevention flag in the language. |
| ↳ `noImplicitAny` | A parameter/variable the compiler can't infer becomes an **error** instead of silently `any`. |
| ↳ `strictFunctionTypes` | Function parameters are checked contravariantly — stops unsound callback assignments. |
| ↳ `strictPropertyInitialization` | Class fields must be initialized (or definitely-assigned) before use. |
| ↳ `useUnknownInCatchVariables` | `catch (e)` types `e` as `unknown`, not `any` — forcing you to narrow before using it. |
| `noUncheckedIndexedAccess` | `arr[i]` and `record[key]` become `T \| undefined` — the index *might* miss. Painful at first, honest forever. (Not on here; try it in a new project.) |
| `verbatimModuleSyntax` ✔ | Imports/exports are emitted exactly as written; type-only imports **must** say `import type`, so erasing them is mechanical. Replaces the older `isolatedModules` + `importsNotUsedAsValues` dance. |
| `skipLibCheck` ✔ | Skips type-checking *inside* `.d.ts` files (yours still type-check at point of use). Massive speed win; the trade-off is that broken declarations in `node_modules` go unnoticed. |
| `module`/`moduleResolution: nodenext` ✔ | Resolve imports the way modern Node.js actually does (ESM, `exports` maps, explicit extensions). |
| `target: ES2022` ✔ | Which JS syntax level the output assumes — also controls which built-in lib types you see. |
| `allowImportingTsExtensions` ✔ | Lets source say `from './x.ts'` (needs a runner like `tsx`; requires `noEmit`). |
| `forceConsistentCasingInFileNames` ✔ | `import './User.ts'` vs `./user.ts` breaks on Linux even if Windows/macOS tolerate it — this makes it an error everywhere. |
| `declaration` | Emit your own `.d.ts` files — mandatory for publishing a library. |
| `exactOptionalPropertyTypes` | `{ a?: string }` stops accepting an *explicit* `a: undefined` — optional means "absent", not "undefined". |

---

## ❓ Why it matters

Without a single declared source of truth, an untyped dependency turns into `any` at **every** call site — and each call site invents its own inline assertion of the shape. Those private copies drift (one thinks the field is `name`, another `fullName`), typos in method names compile, and the compiler can't help at exactly the boundary where help is most needed. And misunderstanding tsconfig flags is how teams end up "using TypeScript" with the safety switched off (`strict: false`, everything implicitly `any`).

---

## ✏️ How to apply

1. **Untyped dependency?** First try `npm i -D @types/<package>`. If it doesn't exist, write a small `.d.ts` with `declare module '<package>'` — type only what you actually use.
2. **Library types missing a field?** Don't fork the file — **augment the module** from your own code.
3. **Designing an extensible API?** Use `interface` so consumers can merge declarations into it.
4. **New project?** Start from `strict: true` + `noUncheckedIndexedAccess` + `verbatimModuleSyntax`. Loosening later is easy; tightening later is a migration.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) shows life without a declaration file:

```typescript
const legacyLib: any = ...;                                       // untyped blob
const user = legacyLib.fetchUser(id) as { id: number; name: string };     // copy #1
const user = legacyLib.fetchUser(id) as { fullName: string; email: string }; // copy #2, drifted
legacyLib.svaeUser?.(user);                                        // typo compiles
```

**Problem:** every call site has a private, drifting idea of the library's types; `fullName` is `undefined` at runtime and the `svaeUser` typo silently no-ops — all of it compiles.

---

## ✅ Best Practice

[`legacy-lib.d.ts`](./legacy-lib.d.ts) declares the untyped module **once**:

```typescript
declare module 'legacy-lib' {
  export interface LegacyOptions { baseUrl: string; timeoutMs?: number }
  export interface LegacyUser { id: number; name: string; email: string }
  export function fetchUser(id: number, options?: LegacyOptions): LegacyUser;
}
```

[`declarations-and-config.ts`](./declarations-and-config.ts) consumes it and demonstrates merging + augmentation:

```typescript
interface AppConfig { appName: string }
interface AppConfig { version: string }            // merges into ONE interface

declare module 'legacy-lib' {
  interface LegacyOptions { retries?: number }     // augmentation: patch, don't fork
}
```

> **Note:** the `'legacy-lib'` parts are **typecheck-only** — the package exists only as an ambient declaration. The demo file still *runs*, because it uses `import type`, which is fully erased at runtime.

---

## ▶️ How to Run

```bash
# Run the code smell (any + drifting inline assertions)
npm run example -- 03-advanced-typescript/declarations-and-config/code-smell.ts

# Run the best practice (merging + augmentation; legacy-lib parts are typecheck-only)
npm run example -- 03-advanced-typescript/declarations-and-config/declarations-and-config.ts

# And the most instructive run of all — the typechecker itself:
npm run typecheck
```

---

## 📚 Further Reading

- TypeScript Handbook — [Declaration Merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) (includes module augmentation)
- TypeScript Handbook — [Modules: ambient modules](https://www.typescriptlang.org/docs/handbook/modules/reference.html#ambient-modules)
- TypeScript Handbook — [Declaration Files guide](https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html)
- TypeScript — [tsconfig reference (every flag explained)](https://www.typescriptlang.org/tsconfig/)
- TypeScript Handbook — [`verbatimModuleSyntax`](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax)
