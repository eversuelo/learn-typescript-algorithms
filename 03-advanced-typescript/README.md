# 03 — Advanced TypeScript

A deep dive into the TypeScript language itself: the type system's power tools, decorators, and how TypeScript and JavaScript coexist in one codebase.

Every lesson pairs a **❌ bad practice** (`code-smell.ts`) with a **✅ best practice** (the fixed implementation) so you can compare them side by side.

---

## 🗺️ Subtopics

| # | Topic | What you'll learn |
|---|-------|-------------------|
| 1 | [Generics Deep Dive](./generics-deep-dive/) | Constraints, defaults, inference pitfalls, when *not* to use generics |
| 2 | [Type Operators](./type-operators/) | `keyof`, `typeof`, indexed access, mapped types, conditional types + `infer`, template literal types, utility types |
| 3 | [Decorators](./decorators/) | TS 5 standard (stage-3) decorators: class & method decorators, decorator factories |
| 4 | [Narrowing & Guards](./narrowing-and-guards/) | Type predicates, `asserts`, discriminated unions, `satisfies` |
| 5 | [Declarations & Config](./declarations-and-config/) | `.d.ts` files, declaration merging, module augmentation, what the key `tsconfig` flags really do |
| 6 | [JS Interop](./js-interop/) | Mixing TS and JS: `allowJs`, `checkJs`, `// @ts-check` + JSDoc, writing `.d.ts` for untyped JS — **the core mechanism for paying technical debt** |

---

## 🔗 Where this connects

- [05-upgrade-projects/js-to-ts-incremental](../05-upgrade-projects/js-to-ts-incremental/) applies JS Interop to migrate a real project file by file.
- [06-technical-debt](../06-technical-debt/) uses these tools to pay down debt in legacy JavaScript safely.
