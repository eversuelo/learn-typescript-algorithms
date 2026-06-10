# Decorators (TypeScript 5 Standard)

> Write a cross-cutting concern **once**, then apply it with one line: `@logged('payments')`.

---

## 📖 What are Decorators?

**Decorators** are functions that wrap or modify classes and class members declaratively. A method decorator receives the original method plus a **context object** (`ClassMethodDecoratorContext`) and can return a replacement method; a class decorator does the same for the whole class.

⚠️ **Standard vs legacy — know which one you're using:**

| | ✅ **Standard decorators (this lesson)** | ❌ Legacy decorators |
|---|---|---|
| Spec | Stage-3 ECMAScript proposal — part of JS itself | TypeScript-only experiment (~2015, Angular-era) |
| tsconfig | **No flag needed** (TS 5.0+, default) | `"experimentalDecorators": true` |
| Method signature | `(original, context: ClassMethodDecoratorContext)` | `(target, propertyKey, descriptor)` |
| Parameter decorators | Not supported (yet) | Supported (used by Angular/NestJS DI) |
| `emitDecoratorMetadata` | Replaced by `context.metadata` | Required for reflection |

The two APIs are **incompatible** — a decorator written for one will not work with the other. New code should use the standard API; this repo's `tsconfig.json` has no `experimentalDecorators` flag, so everything here is standard.

Three shapes shown in this lesson:

- **Method decorator** — `@memoize` (takes the method directly).
- **Method decorator factory** — `@logged('payments')`, `@deprecated('msg')` (a function that takes options and *returns* the decorator).
- **Class decorator** — `@frozen` (uses `context.addInitializer` to run after the class is fully set up).

---

## ❓ Why it matters

Logging, timing, caching, deprecation warnings, authorization checks... these are **cross-cutting concerns**: they apply to many methods but belong to none of them. Inlined by hand, they bury the one line of business logic under six lines of boilerplate — and every copy is a chance to drift (different log format, forgotten timing, missed method). Changing the log format means editing every method in the codebase.

A decorator turns N hand-maintained copies into **one implementation + N one-line annotations**, and keeps method bodies pure business logic.

---

## ✏️ How to apply

1. **Spot the repeated wrapper pattern**: code before the logic + code after the logic, identical across methods.
2. **Extract it into a decorator** that calls `original.call(this, ...args)` in the middle.
3. **Make it a factory** if it needs configuration: `function logged(label: string) { return function (original, context) {...} }`.
4. **Type it generically** — `<This, Args extends unknown[], Return>` — so it works on any method without `any`.
5. For class decorators that mutate the class (like freezing), use **`context.addInitializer`** so the work runs after the class is fully constructed.
6. Decorators **compose bottom-up**: in `@deprecated(...) @logged(...) method()`, `logged` wraps the method first, then `deprecated` wraps that.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) inlines logging + timing into **every** method:

```typescript
processPayment(amount: number): string {
  console.log(`→ processPayment(${amount})`);          // boilerplate
  const start = performance.now();                      // boilerplate
  const result = `payment-${amount.toFixed(2)}`;        // ← the actual logic
  const ms = (performance.now() - start).toFixed(2);    // boilerplate
  console.log(`← processPayment took ${ms}ms`);         // boilerplate
  return result;
}
// ...copied into refund(), getBalance(), legacyCharge() — already drifting
```

**Problem:** 1 line of logic, 5 lines of duplicated noise — and copy #3 already drifted (different arrow style, timing forgotten).

---

## ✅ Best Practice

[`decorators.ts`](./decorators.ts) writes each concern once:

```typescript
@frozen
class PaymentService {
  @logged('payments')
  processPayment(amount: number): string {
    return `payment-${amount.toFixed(2)}`;   // ONLY the logic remains
  }

  @memoize
  getBalance(accountId: string): number { ... }

  @deprecated('use processPayment instead')
  @logged('payments')
  legacyCharge(amount: number): string { ... }
}
```

The decorators are fully typed (`ClassMethodDecoratorContext`, no `any` leaking to callers) and verified to run under `tsx`.

---

## ▶️ How to Run

```bash
# Run the code smell (copy-pasted cross-cutting concerns)
npm run example -- 03-advanced-typescript/decorators/code-smell.ts

# Run the best practice (standard decorators)
npm run example -- 03-advanced-typescript/decorators/decorators.ts
```

---

## 📚 Further Reading

- TypeScript 5.0 Release Notes — [Decorators](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#decorators)
- TC39 — [Decorators proposal (stage 3)](https://github.com/tc39/proposal-decorators)
- TypeScript Handbook — [Decorators (legacy `experimentalDecorators`)](https://www.typescriptlang.org/docs/handbook/decorators.html) — kept for contrast; note the big warning banner
- TypeScript 5.2 Release Notes — [Decorator Metadata](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-2.html#decorator-metadata)
