# Codemods — Automated Rewrites with ts-morph

> A codemod is a program that edits programs. When the same mechanical change must happen in dozens of places, you don't open dozens of files — you write the transform once and let the AST do the walking.

---

## 📖 What & Why

Migrations are full of changes that are **mechanical but tedious**: `var` → `let`/`const`, adding `.js` extensions to relative imports ([ESM migration](../esm-migration/) step 3), renaming an API across the codebase, rewriting `require` to `import`. Doing these by hand is slow, boring, and — worse — *inconsistent*: by occurrence #40 a human starts making typos.

A codemod operates on the **AST** (abstract syntax tree), not on text. That's the difference between it and find-and-replace: a regex for `var ` also matches the word inside a string literal or a comment; an AST transform only ever touches actual `var` declarations, and can answer semantic questions like *"is this variable ever reassigned?"* before deciding what to write.

**Rule of thumb: 3+ occurrences.** One or two occurrences — just edit them. Three or more of the *same structural change* (and especially anything in the dozens) — the codemod is faster, and it's reusable on the next repo, the next branch, and in the PRs your teammates have open.

### Tool landscape

| Tool | What it is | Reach for it when |
|---|---|---|
| **ts-morph** | TypeScript wrapper over the TS compiler API: navigate/edit nodes, *type-aware* (it can ask the type checker questions) | TypeScript codebases; transforms that need semantic info ("is this reassigned?", "what type is this?") — what this lesson uses |
| **jscodeshift** | Facebook's codemod runner over recast; preserves formatting aggressively; huge ecosystem of published transforms (React, Next.js ship theirs as jscodeshift mods) | Running *existing published* codemods; plain-JS codebases |
| **ESLint `--fix`** | Lint rules with autofixers | The transform already exists as a rule (`no-var`, `prefer-const`, import ordering) — always check here FIRST before writing anything |

---

## 🗺️ Migration Playbook

1. **Check if the codemod already exists.** ESLint rule with `--fix`? A published jscodeshift transform from the framework's migration guide? Don't write what you can run.
2. **Start from a clean git tree.** `git status` must be empty. The codemod's entire output must be reviewable as one isolated diff — mixed with hand edits it's unreviewable, and a bad transform must be revertible with `git checkout .`.
3. **Write the transform against sample input first.** [`var-to-const-codemod.ts`](./var-to-const-codemod.ts) shows the pattern: ts-morph's `useInMemoryFileSystem: true` gives you a sandboxed Project, so you iterate on the transform with a tight feedback loop and zero risk to real files.
4. **Encode the decision, not just the substitution.** The interesting part of var→const is the *condition*: `const` only if never reassigned. That's an AST/semantic query (`findReferencesAsNodes()` + "is any reference a write?"), impossible with regex.
5. **Point it at the real codebase** — swap the in-memory FS for the real one and save:
   ```typescript
   const project = new Project({ tsConfigFilePath: "tsconfig.json" });
   // ...same transform...
   project.saveSync();
   ```
6. **Review the diff like a hostile PR.** `git diff` every hunk. Codemods are confident and wrong in the same way everywhere — one bad assumption is repeated 80 times.
7. **Typecheck and test after.** `npm run check`. The transform edited syntax; only the compiler and tests confirm it preserved meaning.
8. **Commit the codemod script with the change.** The script *is* the documentation of what was done — and the next migration will want it.

---

## 🚩 Before

The sample input inside [`var-to-const-codemod.ts`](./var-to-const-codemod.ts) — legacy `var` soup where mutability intent is invisible:

```javascript
var taxRate = 0.21;
var total = 0;
for (var i = 0; i < prices.length; i++) {
  total += prices[i];
}
```

## ✅ After

The script's actual output — `const` where the binding never changes, `let` only where it really mutates, decided per-variable by reference analysis:

```javascript
const taxRate = 0.21;
let total = 0;
for (let i = 0; i < prices.length; i++) {
  total += prices[i];
}
```

Run summary printed by the script: `var → const: 3 (never reassigned)`, `var → let: 3 (reassigned somewhere)`.

---

## ⚠️ Pitfalls

- **Running on a dirty tree.** Your half-finished feature work and the codemod's 200 edits become one inseparable blob. Clean tree, codemod, commit — then resume.
- **Regex masquerading as a codemod.** `sed 's/var /let /'` rewrites strings, comments, and `variance`. If the transform needs to know what the code *means*, it needs an AST.
- **Trusting the transform because it's automated.** Automation repeats your one mistake at scale. The diff review (step 6) is not optional.
- **Skipping the typecheck.** A transform can produce syntactically valid code that no longer compiles (e.g., `const` for a variable reassigned in a file the script didn't load). `tsc --noEmit` after, every time.
- **Over-engineering below the threshold.** Two occurrences don't justify an afternoon of AST spelunking. The 3+ rule cuts both ways.
- **Forgetting edge bindings.** Destructuring, shadowing, closures over loop variables — the sample script handles destructured `var` conservatively (keeps `let`); your real codemod needs the same humility: when unsure, choose the semantics-preserving option.

---

## ▶️ How to Run

```bash
npm run example -- 05-upgrade-projects/codemods/var-to-const-codemod.ts
```

Prints the legacy source, the transformed output, and a const/let summary. Everything happens in an in-memory file system — no files on disk are modified.

---

## 📚 Further Reading

- [ts-morph documentation](https://ts-morph.com/) — navigation, manipulation, and the in-memory file system
- [jscodeshift](https://github.com/facebook/jscodeshift) — the runner used by most published framework codemods
- [AST Explorer](https://astexplorer.net/) — paste code, see its AST; the indispensable codemod-writing companion
- ESLint rules with autofix: [`no-var`](https://eslint.org/docs/latest/rules/no-var), [`prefer-const`](https://eslint.org/docs/latest/rules/prefer-const) — this exact lesson's transform, productionized
- [../esm-migration](../esm-migration/) — a migration whose extension-rewrite step is a natural codemod target
