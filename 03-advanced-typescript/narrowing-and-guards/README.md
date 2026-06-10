# Narrowing & Guards

> An assertion (`as`) tells the compiler to **trust you**. A guard gives the compiler **proof**. Trust lies; proof doesn't.

---

## 📖 What is Narrowing?

**Narrowing** is how TypeScript refines a wide type (`unknown`, a union) into a specific one by following the runtime checks in your code:

- **Built-in narrowing** — `typeof x === 'string'`, `x instanceof Date`, `'id' in x`: inside the `if`, the type is narrowed automatically.
- **Custom type predicates** — `function isOrder(x: unknown): x is Order`: your own runtime check that *teaches* the compiler what passing it means.
- **Assertion functions** — `function assertIsOrder(x: unknown): asserts x is Order`: the throw-on-failure flavour; after the call, the type *is* `Order`.
- **Discriminated unions** — a union of objects sharing a literal `kind` field; `switch (event.kind)` narrows each branch, and a `default: assertNever(event)` makes the switch **exhaustive**: add a union member and the code stops compiling until every switch handles it.
- **`satisfies`** — validates a value against a type **without widening it**: typos are compile errors, but literal types are preserved.

---

## ❓ Why it matters

`JSON.parse(json) as Order` doesn't check anything — it *relabels* whatever came back. Garbage in, "Order" out: the value is wrong but the type says it's fine, so the crash happens later, far from the cause, in code that innocently trusted the type. Likewise, a `switch` with a silent `default` keeps compiling when the union grows — and quietly mishandles the new case forever.

Guards move the failure to the **boundary**, where it's loud, near the cause, and typed: after `assertIsOrder(data)`, the compiler's `Order` is actually true.

---

## ✏️ How to apply

1. **Type external input as `unknown`**, never `as T` — JSON, network responses, env vars, `catch` variables.
2. **Write one predicate per boundary type** (`isOrder`) and reuse it; wrap it in an assertion function (`assertIsOrder`) for throw-on-failure call sites.
3. **Model variants as a discriminated union** with a literal `kind`/`type` field.
4. **End every switch over a union with `assertNever(x: never)`** — that turns "forgot a case" into a compile error.
5. **Use `satisfies`** for config objects: validation without widening.
6. Treat every `as` in review as a question: "what check is this replacing?"

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) silences the compiler instead of convincing it:

```typescript
function parseOrder(json: string): Order {
  return JSON.parse(json) as Order;          // hope-driven development
}

switch (status) {
  case 'pending': ...
  case 'paid': ...
  case 'shipped': ...
  default: return 'Unknown';                  // 'cancelled' falls here forever
}

const statusColors = { ..., shiped: 'blue' } as Record<string, string>; // typo compiles
```

**Problem:** `parseOrder('{"oops":true}')` returns a value whose `total` is typed `number` but is `undefined` at runtime; the new `'cancelled'` status is silently labeled "Unknown"; the `shiped` typo ships.

---

## ✅ Best Practice

[`narrowing-and-guards.ts`](./narrowing-and-guards.ts) replaces every assertion with a check the compiler can follow:

```typescript
function isOrder(value: unknown): value is Order { ...real runtime checks... }
function assertIsOrder(value: unknown): asserts value is Order { ... }

function parseOrder(json: string): Order {
  const data: unknown = JSON.parse(json);
  assertIsOrder(data);     // garbage fails HERE, loudly
  return data;             // narrowed — no `as` needed
}

switch (event.kind) {
  ...
  default: return assertNever(event);  // new kind = compile error, not silence
}

const statusColors = { ... } as const satisfies Record<OrderStatus, string>; // typo = error, literals kept
```

[`narrowing-and-guards.test.ts`](./narrowing-and-guards.test.ts) proves the payoff: every malformed shape that the code smell's `as Order` would have let through is rejected at the boundary.

---

## ▶️ How to Run

```bash
# Run the code smell (assertions everywhere)
npm run example -- 03-advanced-typescript/narrowing-and-guards/code-smell.ts

# Run the best practice (guards and narrowing)
npm run example -- 03-advanced-typescript/narrowing-and-guards/narrowing-and-guards.ts

# Run the tests
npx vitest run 03-advanced-typescript/narrowing-and-guards
```

---

## 📚 Further Reading

- TypeScript Handbook — [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- TypeScript Handbook — [Using type predicates](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates)
- TypeScript Handbook — [Discriminated unions & exhaustiveness checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
- TypeScript 3.7 Release Notes — [Assertion functions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html#assertion-functions)
- TypeScript 4.9 Release Notes — [The `satisfies` operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)
