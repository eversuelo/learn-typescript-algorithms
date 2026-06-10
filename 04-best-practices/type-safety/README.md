# Type Safety — `unknown` over `any`, Parse Don't Assume, Branded Types

> "Make illegal states unrepresentable." — Yaron Minsky

---

## 📖 What is Type Safety (in practice)?

Three habits that keep the compiler working *for* you:

1. **`unknown` over `any`** — `any` turns the type checker off for every value it touches. `unknown` is the safe counterpart: you can hold it, but you must **prove its shape** before using it.
2. **Parse, don't assume** — data crossing a boundary (HTTP responses, `JSON.parse`, env vars, user input) has no compile-time guarantees. Validate it **once, at the boundary**, with a type guard; everything past that point is genuinely typed.
3. **Branded (nominal) types** — TypeScript is structural, so `UserId` and `OrderId` aliased to `string` are interchangeable. A *brand* (`string & { [brand]: 'UserId' }`) makes them incompatible at compile time while remaining plain strings at runtime.

---

## ❓ Why it matters

- One `any` infects everything downstream — typos like `user.adress` compile and surface as `undefined` deep inside business logic, far from the real bug.
- Unchecked `JSON.parse` means your types *lie*: the annotation says `User`, the runtime value can be anything the server sent.
- ID mix-ups (passing a `UserId` where an `OrderId` belongs) are among the most expensive production bugs — and structurally they typecheck.

---

## ✏️ How to apply

1. Type every boundary input as `unknown` (`const data: unknown = JSON.parse(json)`).
2. Write a **type guard** (`value is UserDto`) that checks each field, and throw early on invalid payloads.
3. Define IDs as branded types and expose **one constructor function** per brand (`toUserId`) so validation has a single home.
4. Enable `strict` and treat any new `any` in a PR as a review flag.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) — `any` everywhere + unchecked `JSON.parse`:

```typescript
function parseUserSmell(json: string): any {
  return JSON.parse(json); // assume, don't parse
}
const user = parseUserSmell(rawApiResponse);
console.log(user.adress?.city);      // typo compiles → undefined
getOrderTotalSmell(user.id);          // user id into an ORDER lookup → NaN
```

**Problem:** every mistake compiles; every failure happens at runtime, far from its cause.

---

## ✅ Best Practice

[`type-safety.ts`](./type-safety.ts) — `unknown` + hand-rolled guard + branded IDs:

```typescript
const data: unknown = JSON.parse(json);
if (!isUserDto(data)) throw new Error('Invalid user payload');

type UserId  = Brand<string, 'UserId'>;
type OrderId = Brand<string, 'OrderId'>;
getOrderTotal(user.id); // ❌ compile error — brands don't mix
```

Validation happens once at the boundary; the rest of the app trusts its types because they were **earned**.

---

## ▶️ How to Run

```bash
npm run example -- 04-best-practices/type-safety/code-smell.ts
npm run example -- 04-best-practices/type-safety/type-safety.ts
```

---

## 📚 Further Reading

- TypeScript Handbook — [`unknown`](https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown) and [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- Alexis King — [Parse, don't validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/)
- Effective TypeScript (Dan Vanderkam) — Item 5: "Limit Use of the `any` Type"
