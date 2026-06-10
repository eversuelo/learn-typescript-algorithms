# Error Handling

> "Error handling is important, but if it obscures logic, it's wrong." — Robert C. Martin

---

## 📖 What is clean error handling?

**Clean error handling** makes failures impossible to ignore and easy to distinguish:

- **Throw `Error` subclasses, never strings or plain objects** — custom error classes carry a stack trace, work with `instanceof`, and form a hierarchy callers can match on.
- **Never swallow errors** — an empty `catch` turns a failure into a mystery.
- **Exhaustive `never` checks** — a `default: assertNever(x)` branch makes the compiler scream when a new union member appears.
- **`Result<T, E>` for expected failures** — model business outcomes ("card declined") as a discriminated union return value; reserve exceptions for actual bugs and unrecoverable situations.

---

## ❓ What happens if you ignore it?

`throw 'oops'` gives you no stack trace and nothing to `instanceof` against, so every `catch` degenerates into string matching. Empty catches hide production failures until a customer calls. A `default: return 'Unknown'` in a switch means new enum members silently fall into a lie — and the compiler, your best reviewer, never gets a chance to object.

Your failures become **invisible, indistinguishable, and discovered by users instead of by the compiler**.

---

## ✏️ How to apply

1. **Define a small error hierarchy** — `class InvalidAmountError extends PaymentError extends Error`, with relevant data as fields.
2. **Handle or rethrow — never ignore.** If you truly must ignore, write a comment proving you thought about it.
3. **Add `assertNever(value: never)` to every switch over a union** — exhaustiveness becomes a compile-time guarantee.
4. **Return `Result<T, E>` for expected failures** so callers are forced by the type system to check `result.ok` before touching the value.
5. **Keep exceptions for the exceptional** — programmer errors and unrecoverable states.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) throws raw strings, swallows the failure, and lets a `default` branch absorb future statuses:

```typescript
throw 'Invalid amount';            // no stack trace, no instanceof
throw { code: 422, msg: '...' };   // a different shape from the same function

try {
  chargeCard(amount);
} catch {
  // Swallowed. The payment failed and NOBODY will ever know why.
}

default:
  return 'Unknown status'; // new statuses silently fall in here
```

**Problem:** failures are untyped, invisible, and the compiler can't help when the `PaymentStatus` union grows.

---

## ✅ Best Practice

[`error-handling.ts`](./error-handling.ts) uses custom error classes, an `assertNever` exhaustive check, and a `Result<T, E>` discriminated union:

```typescript
class InvalidAmountError extends PaymentError {
  constructor(public readonly amount: number) {
    super(`Invalid payment amount: ${amount}`);
  }
}

type Result<T, E extends Error> = { ok: true; value: T } | { ok: false; error: E };

const result = chargeCard(amount);
if (result.ok) console.log(result.value);          // narrowed to success
else console.error(result.error.message);          // failure handled explicitly

default:
  return assertNever(status); // stops compiling if a case is forgotten
```

Failures are now **typed values the compiler forces you to handle**.

---

## ▶️ How to Run

```bash
# Run the code smell (string throws + swallowed errors)
npm run example -- 01-clean-code/error-handling/code-smell.ts

# Run the clean implementation
npm run example -- 01-clean-code/error-handling/error-handling.ts
```

---

## 📚 Further Reading

- Robert C. Martin — _Clean Code_, Chapter 7: "Error Handling"
- TypeScript Handbook — [Exhaustiveness checking with `never`](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)
- Rust by Example — [`Result`](https://doc.rust-lang.org/rust-by-example/error/result.html) (the language that popularized this pattern)
