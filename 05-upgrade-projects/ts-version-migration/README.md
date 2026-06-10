# TS Version Migration & the Strictness Ratchet

> Upgrading TypeScript is two separate migrations that people conflate: **the compiler version** (what tsc can do) and **the strictness level** (what tsc demands of you). Do them separately, and only ever tighten.

---

## 📖 What & Why

TypeScript does **not** follow semver — minor releases (5.4 → 5.5) routinely change type inference and surface new errors in code that compiled before. That's not breakage, that's the point: a smarter compiler finds bugs the old one missed. So compiler upgrades need the same discipline as any dependency bump.

The second migration is the **strictness ratchet**: most legacy projects start with `strict: false` because that's what made the initial migration possible. Leaving it there means the compiler is only checking a fraction of what it could. The ratchet is the practice of enabling strict flags **one at a time, in dependency order, never loosening one once it's on** — like a ratchet wrench, it only turns one way.

Why one flag at a time? Flipping `strict: true` on a legacy codebase can produce thousands of errors at once — an unreviewable, unshippable mega-PR. One flag yields one *bug class* to fix per PR, and each flag's fixes make the next flag cheaper (e.g., the annotations added for `noImplicitAny` reduce the fallout from `strictNullChecks`).

---

## 🗺️ Migration Playbook

### Part A — upgrading the compiler itself

1. **Read the release notes first** ([devblogs.microsoft.com/typescript](https://devblogs.microsoft.com/typescript/)). Every release lists "breaking changes" — usually inference improvements that will flag previously-accepted code.
2. **Bump one minor at a time** (`5.6 → 5.7 → 5.8`, not `5.6 → 5.8`), pinned exactly:
   ```bash
   npm install --save-dev --save-exact typescript@5.7
   npx tsc --noEmit
   ```
   Pin exactly because TS doesn't follow semver — a `^` range can silently change your compiler in CI.
3. **Fix new errors in the same PR as the bump.** If an error reveals a real bug, fix the bug. If it's a false positive you can't address now, add a single `// @ts-expect-error TODO(#ticket)` — never a blanket `// @ts-nocheck`.
4. **Verify your tooling matrix:** editor TS version (VS Code: "TypeScript: Select TypeScript Version" → workspace), `@typescript-eslint` support range, and your build tool all need to agree with the new compiler.

### Part B — the strictness ratchet (one flag per PR, in this order)

5. **`noImplicitAny`** — first, because everything else builds on values having known types. Fallout: add parameter/property annotations. Cheap mechanical work, huge payoff.
6. **`strictNullChecks`** — the big one. `null`/`undefined` leave every type and must be modeled explicitly. Fallout: add `| undefined`, guards, and early returns where the data really can be absent — each fix is documentation of a real edge case.
7. **`strictFunctionTypes`** — function parameters become contravariant; unsound callback assignments get rejected. Fallout is usually small but each hit is a genuine soundness hole.
8. **Finish `strict: true`** — turn on the umbrella flag (covers the remaining members: `strictBindCallApply`, `strictPropertyInitialization`, `noImplicitThis`, `alwaysStrict`, `useUnknownInCatchVariables`). From now on, new strict-family flags added in future TS versions auto-enable on compiler upgrades.
9. **`noUncheckedIndexedAccess`** — the final click, *not* included in `strict`. Indexing arrays/records yields `T | undefined`. Noisiest flag, strongest guarantee — schedule it last and expect real refactoring.
10. **Never loosen.** Delete each flag's name from your "TODO" list, never from tsconfig. If one file genuinely can't comply yet, isolate it (separate tsconfig project or `@ts-expect-error` with a ticket) rather than lowering the whole project's bar.

---

## 🚩 Before

A typical post-JS-migration tsconfig — everything off, compiler floating:

```jsonc
// package.json
"devDependencies": { "typescript": "^4.9.0" }   // ^ range: compiler drifts

// tsconfig.json
{
  "compilerOptions": {
    "strict": false        // implicit anys, nullable lies, unsound callbacks
  }
}
```

## ✅ After

```jsonc
// package.json
"devDependencies": { "typescript": "5.8.3" }    // exact pin, bumped deliberately

// tsconfig.json
{
  "compilerOptions": {
    "strict": true,                  // reached one flag at a time
    "noUncheckedIndexedAccess": true // the extra click beyond strict
  }
}
```

[`ratchet-examples.ts`](./ratchet-examples.ts) shows the **bug class each flag kills**, one annotated function per flag — e.g. for `strictNullChecks`:

```typescript
const found = users.find((u) => u === name); // string | undefined — the truth
if (found === undefined) {
  return "(no such user)";
}
return found.toUpperCase(); // narrowed to `string` — safe
```

Each example compiles under full strict and carries a comment showing the looser code the flag would have rejected, with the exact `TSxxxx` error.

---

## ⚠️ Pitfalls

- **Treating TS bumps as semver-safe.** `5.4 → 5.5` can and does flag previously-green code. Pin exactly, bump deliberately, read the notes.
- **Flipping `strict: true` in one PR on a legacy codebase.** Thousands of errors, reviewers approve blind, `any` gets sprayed to make it green. One flag per PR.
- **Silencing fallout with `as any` / `!` instead of fixing it.** `user!.email` doesn't make the `undefined` go away at runtime — it just deletes the warning. Every non-null assertion is a bet with no payout.
- **Loosening "temporarily".** A flag turned off "for the release" never comes back; new violations accumulate the same day. The ratchet only turns one way.
- **Forgetting `noUncheckedIndexedAccess` exists.** Teams reach `strict: true` and declare victory while every `array[i]` and `record[key]` is still a potential `undefined` lie.

---

## ▶️ How to Run

```bash
npm run example -- 05-upgrade-projects/ts-version-migration/ratchet-examples.ts
```

---

## 📚 Further Reading

- [TypeScript release notes](https://www.typescriptlang.org/docs/handbook/release-notes/overview.html) — the breaking-changes sections
- [tsconfig reference — strict](https://www.typescriptlang.org/tsconfig/#strict) and [noUncheckedIndexedAccess](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess)
- [typescript-eslint — supported TypeScript versions](https://typescript-eslint.io/users/dependency-versions/)
- [../dependency-upgrades](../dependency-upgrades/) — the general one-upgrade-per-PR discipline this playbook applies to the compiler
