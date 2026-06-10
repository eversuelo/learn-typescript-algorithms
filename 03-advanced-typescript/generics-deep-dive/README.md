# Generics Deep Dive

> A generic exists to **connect** two parts of a signature. If it connects nothing, it shouldn't exist.

---

## 📖 What are Generics?

**Generics** are type parameters: placeholders for types that get filled in at the call site. They let you write logic **once** and have the compiler track the relationship between inputs and outputs — `first<T>(items: T[]): T | undefined` promises "whatever array type goes in, that element type comes out."

The power tools covered here:

- **Constraints** — `K extends keyof T` restricts what a type parameter can be, and unlocks safe operations on it.
- **Defaults** — `interface ApiResponse<T = unknown>` gives callers a fallback so they aren't forced to spell out a type they don't care about.
- **Multiple type parameters** — `merge<T, U>(a: T, b: U): T & U`, where each parameter tracks one input.
- **Inference pitfalls** — TypeScript widens literals by default (`wrap('pending')` infers `string`, not `'pending'`); `const` type parameters (TS 5.0) keep the literal.
- **When NOT to use generics** — a type parameter that appears **only once** in a signature relates nothing to nothing. `printLabel<T extends string>(label: T): void` is just `printLabel(label: string): void` with extra noise.

---

## ❓ Why it matters

Without generics you end up in one of two bad places:

1. **Copy-paste land** — `firstString`, `firstNumber`, `firstInvoice`... identical logic, N copies, N places to fix every bug.
2. **`any` land** — one function, zero safety. `any` is contagious: everything it touches stops being checked.

And with *unconstrained or pointless* generics you get a third bad place: signatures that look smart but guarantee nothing (and often need `as` assertions inside to even compile).

---

## ✏️ How to apply

1. **Spot duplication that differs only by type** — that's a generic waiting to happen.
2. **Add the weakest constraint that makes the body compile without assertions** (`extends object`, `extends keyof T`...). If you need `as` inside, your constraint is wrong.
3. **Count appearances**: every type parameter should appear **at least twice** in the signature (input ↔ output, or input ↔ input). One appearance = delete it.
4. **Prefer `unknown` over `any`** as a default type parameter.
5. **Reach for `const` type parameters** when callers pass literals you want to preserve.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) shows both failure modes side by side:

```typescript
function firstString(items: string[]): string | undefined { ... } // copy 1
function firstNumber(items: number[]): number | undefined { ... } // copy 2
function firstInvoice(items: Invoice[]): Invoice | undefined { ... } // copy 3
function firstAny(items: any[]): any { ... }                      // "fix" that erases safety

function printLabel<T extends string>(label: T): void { ... }     // T used once = noise
function pluckLoose<T>(obj: T, key: string): unknown { ... }      // key unrelated to obj
```

**Problem:** three copies of one function, an `any` escape hatch that disables the compiler, and generics that *look* typed but catch nothing (`pluckLoose(invoice, 'totel')` compiles, then returns `undefined` at runtime).

---

## ✅ Best Practice

[`generics-deep-dive.ts`](./generics-deep-dive.ts) replaces all of it:

```typescript
function first<T>(items: readonly T[]): T | undefined { ... }      // one impl, full safety
function pluck<T, K extends keyof T>(obj: T, key: K): T[K] { ... } // typo = compile error
function merge<T extends object, U extends object>(a: T, b: U): T & U { ... }
interface ApiResponse<T = unknown> { status: number; data: T }     // default, not any
function wrapConst<const T>(value: T): { value: T } { ... }        // keeps literal types
function printLabel(label: string): void { ... }                   // no generic needed
```

Each type parameter appears at least twice, each constraint makes the body compile **without assertions**.

---

## ▶️ How to Run

```bash
# Run the code smell (copy-paste + any + pointless generics)
npm run example -- 03-advanced-typescript/generics-deep-dive/code-smell.ts

# Run the best practice (well-constrained generics)
npm run example -- 03-advanced-typescript/generics-deep-dive/generics-deep-dive.ts
```

---

## 📚 Further Reading

- TypeScript Handbook — [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- TypeScript Handbook — [Keyof Type Operator](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)
- TypeScript 5.0 Release Notes — [`const` Type Parameters](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters)
- TypeScript Wiki — ["The Golden Rule of Generics"](https://effectivetypescript.com/2020/08/12/generics-golden-rule/) (every type parameter should appear twice)
