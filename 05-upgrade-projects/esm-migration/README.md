# ESM Migration (CommonJS → ES Modules)

> CommonJS (`require`/`module.exports`) is Node's legacy module system. ES Modules (`import`/`export`) are the JavaScript standard — and the only system that gives you static analysis, tree-shaking, and top-level await.

---

## 📖 What & Why

For years Node projects shipped CommonJS because they had to. Today the ecosystem has flipped: new packages increasingly publish **ESM-only**, and a CJS codebase hits `ERR_REQUIRE_ESM` walls when upgrading dependencies. Migrating buys you:

- **Static imports** — tools (and TypeScript) can see the whole module graph without executing code: tree-shaking, accurate auto-imports, reliable refactors.
- **Top-level `await`** — initialization code without the `async function main()` wrapper.
- **One module reality** — `module: nodenext` makes TypeScript follow Node's actual resolution rules instead of a permissive approximation, so "compiles" finally means "resolves at runtime".

The catch: ESM is *stricter*. Relative imports need explicit file extensions, `__dirname`/`require.resolve` disappear, and JSON imports need attributes. The playbook below takes them in order.

---

## 🗺️ Migration Playbook

1. **Declare the package ESM** — in `package.json`:

   ```jsonc
   { "type": "module" }
   ```

   From this moment every `.js` file in the package is interpreted as ESM. (Escape hatches: `.cjs` forces CommonJS, `.mjs` forces ESM, regardless of `type`.)

2. **Point TypeScript at Node's real resolver** — in `tsconfig.json`:

   ```jsonc
   {
     "compilerOptions": {
       "module": "nodenext",
       "moduleResolution": "nodenext",
       "verbatimModuleSyntax": true   // import/export emitted exactly as written
     }
   }
   ```

3. **Add explicit extensions to every relative import.** ESM in Node does **no** extension guessing and **no** directory-index resolution:

   ```typescript
   import { add } from "./math";        // ❌ ERR_MODULE_NOT_FOUND at runtime
   import { add } from "./math.js";     // ✅ compiled output (note: .js even in .ts source!)
   import { add } from "./math.ts";     // ✅ what this repo uses (allowImportingTsExtensions + tsx)
   ```

   Codemod-able — see [../codemods](../codemods/) rather than hand-editing hundreds of imports.

4. **Convert module syntax** mechanically:

   | CommonJS | ESM |
   |---|---|
   | `const x = require("y")` | `import x from "y"` / `import { a } from "y"` |
   | `module.exports = { a, b }` | `export function a() {}` / `export { b }` |
   | `module.exports = fn` | `export default fn` |
   | `__dirname`, `__filename` | `import.meta.dirname`, `import.meta.url` |
   | `require("./data.json")` | `import data from "./data.json" with { type: "json" }` |

5. **Declare your public surface with the `exports` field** (if you publish the package):

   ```jsonc
   {
     "exports": {
       ".":        { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
       "./utils":  { "types": "./dist/utils.d.ts", "import": "./dist/utils.js" }
     }
   }
   ```

   `exports` both *exposes* the listed entry points and *encapsulates* everything else — consumers can no longer deep-import `your-pkg/dist/internal.js`.

6. **Unwrap async entry points to top-level `await`** — `await Promise.resolve(...)` at module top level is now legal; delete the `main().catch(...)` boilerplate (keep a process-level error handler).

7. **Run the real thing.** `tsc` passing is not enough — module resolution bugs are runtime bugs. Execute the entry point with Node (or `tsx`) and exercise the import graph before merging.

---

## 🚩 Before

[`before/math.example.js`](./before/math.example.js) + [`before/app.example.js`](./before/app.example.js) — CommonJS pair:

```javascript
// math.example.js
module.exports = { add: add, average: average };

// app.example.js
var math = require("./math.example");      // extension-less, resolved by guessing
function main() {                           // wrapper because no top-level await
  return Promise.resolve(0.21).then(...);
}
```

## ✅ After

[`after/math.ts`](./after/math.ts) + [`after/app.ts`](./after/app.ts) — ESM pair:

```typescript
// math.ts
export function add(a: number, b: number): number { ... }

// app.ts
import { add, average } from "./math.ts";  // explicit extension, static, typed

const taxRate = await Promise.resolve(0.21); // top-level await — no wrapper
```

---

## ⚠️ Pitfalls

- **`ERR_REQUIRE_ESM`** — a CJS file `require()`s an ESM-only package. Fixes, best first: finish migrating the requiring file to ESM; or use dynamic `import()` from CJS (it returns a promise — works in both systems); note Node ≥ 22.12 can `require()` *synchronous* ESM graphs natively. Pinning the old CJS version of the dependency is the temporary fix that becomes permanent — avoid.
- **`ERR_MODULE_NOT_FOUND` for a file that exists** — you forgot the extension or relied on `index.js` directory resolution. ESM resolves *exact* specifiers only.
- **Writing `./math` and shipping it because the editor resolved it** — TypeScript with non-nodenext settings happily accepts what Node rejects. `module: nodenext` makes the compiler and runtime agree.
- **The dual-package hazard** — publishing both CJS and ESM builds means a dependency tree can load *both copies*: `instanceof` checks fail across the boundary and module-level singletons (caches, registries) silently exist twice. Prefer ESM-only for new releases; if you must dual-publish, keep state and classes in one shared CJS core that both wrappers re-export.
- **`exports` field lockout** — adding `exports` breaks every consumer deep-importing untargeted paths. It's the right move, but it's semver-major.
- **`__dirname is not defined`** — CJS globals don't exist in ESM. Use `import.meta.dirname` (Node ≥ 20.11) or `path.dirname(fileURLToPath(import.meta.url))`.

---

## ▶️ How to Run

```bash
# The migrated ESM app (imports ./math.ts, uses top-level await)
npm run example -- 05-upgrade-projects/esm-migration/after/app.ts

# The legacy CommonJS app — this FAILS on purpose in this repo:
node 05-upgrade-projects/esm-migration/before/app.example.js
# ReferenceError: require is not defined in ES module scope
```

> Why does the before-file crash? This repo's root `package.json` already declares `"type": "module"` (playbook step 1), so Node treats every `.js` file as ESM and `require` no longer exists. That error is a live demo of exactly what step 1 does to leftover CommonJS files. To see the legacy pair actually run, copy `before/` somewhere outside the repo and rename both files to `.cjs` (updating the `require` path accordingly).

---

## 📚 Further Reading

- Node.js docs — [ECMAScript modules](https://nodejs.org/api/esm.html) and [Packages: `exports`](https://nodejs.org/api/packages.html#exports)
- TypeScript docs — [Modules: choosing compiler options](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html)
- Node.js docs — [Dual CommonJS/ES module packages](https://nodejs.org/api/packages.html#dual-commonjses-module-packages) (the dual-package hazard)
- [../codemods](../codemods/) — automating the mechanical rewrite steps
