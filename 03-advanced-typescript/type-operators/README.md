# Type Operators

> Don't write types twice. **Derive** every variation from one source of truth — then drift becomes impossible.

---

## 📖 What are Type Operators?

**Type operators** let you compute new types from existing ones, the way functions compute new values from existing values:

| Operator | What it does | Example |
|----------|--------------|---------|
| `keyof T` | Union of property names | `keyof User` → `'id' \| 'name' \| ...` |
| `typeof v` | Type of a runtime value | `type Config = typeof apiConfig` |
| `T[K]` (indexed access) | Type of one property | `User['role']` |
| Mapped types | Transform every property | `{ [K in keyof T]: T[K] }` |
| Key remapping with `as` | Rename keys while mapping | `[K in keyof T as \`get${Capitalize<string & K>}\`]` |
| Conditional types + `infer` | Type-level if/else with extraction | `T extends Promise<infer U> ? U : T` |
| Template literal types | String types built from unions | `` `user:${'created' \| 'deleted'}` `` |

And the **built-in utility types** are just pre-packaged combinations of these: `Partial`, `Pick`, `Omit`, `Record`, `ReturnType` (all implemented with mapped/conditional types under the hood).

---

## ❓ Why it matters

Every hand-copied type is a **fork** of the original — and forks drift. The update shape misses the new field, the key union misses the new key, the config type disagrees with the config value. None of this is a compile error: the code keeps building while the types quietly stop describing reality. That's when people start sprinkling `any` and `as unknown as` to "make it work", and type safety is gone exactly where you need it most.

Derived types can't drift: change the source type and every `Pick`, `Partial`, `keyof`, and `Record` either updates itself or **fails to compile right where the fix is needed**.

---

## ✏️ How to apply

1. **Pick one source of truth** per concept — a single `interface User`, or a runtime value + `typeof` (e.g. config objects).
2. **Derive, don't copy**: `Partial<Omit<User, 'id'>>` instead of a hand-written `UserUpdate`; `keyof User` instead of a hand-typed key union.
3. **Use `Record<Union, V>` for exhaustive maps** — adding a union member then forces you to handle it.
4. **Use `ReturnType<typeof fn>`** when a function's return shape *is* the definition — don't restate it.
5. Reach for mapped/conditional/template-literal types when the built-ins aren't enough — that's all they're made of anyway.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) shows four hand-maintained copies of one type, all drifted:

```typescript
interface User { id; name; email; role; lastLoginAt }   // grew last sprint...
interface UserUpdate { id?; name?; email?; role? }       // missing lastLoginAt, id updatable?!
type UserField = 'id' | 'name' | 'email' | 'role';       // missing 'lastLoginAt'
interface ApiConfig { ...; retries: string }              // value says number
function fetchUser(id: number): any { ... }               // gave up entirely
```

**Problem:** every copy compiles, every copy is wrong, and the only way to connect the drifted twins is lying to the compiler (`as unknown as ApiConfig`).

---

## ✅ Best Practice

This subtopic uses **two** fixed files:

[`type-operators.ts`](./type-operators.ts) — the core operators, all deriving from one `User`:

```typescript
type UserField = keyof User;                       // always complete
type ApiConfig = typeof apiConfig;                 // can't disagree with the value
type UserRole  = User['role'];                     // indexed access, no duplication
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };
type Awaitedish<T> = T extends Promise<infer Inner> ? Inner : T;
type UserEvent = `user:${'created' | 'updated' | 'deleted'}`;
```

[`utility-types.ts`](./utility-types.ts) — the built-in utility types on the same domain:

```typescript
type UserUpdate  = Partial<Omit<User, 'id'>>;      // id not even mentionable
type UserPreview = Pick<User, 'id' | 'name'>;
type NewUser     = Omit<User, 'id' | 'lastLoginAt'>;
const roleLabels: Record<User['role'], string> = { ... }; // exhaustive map
type AuditEntry  = ReturnType<typeof buildAuditEntry>;
```

---

## ▶️ How to Run

```bash
# Run the code smell (drifted hand-copied types)
npm run example -- 03-advanced-typescript/type-operators/code-smell.ts

# Run the best practices
npm run example -- 03-advanced-typescript/type-operators/type-operators.ts
npm run example -- 03-advanced-typescript/type-operators/utility-types.ts
```

---

## 📚 Further Reading

- TypeScript Handbook — [Keyof Type Operator](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)
- TypeScript Handbook — [Typeof Type Operator](https://www.typescriptlang.org/docs/handbook/2/typeof-types.html)
- TypeScript Handbook — [Indexed Access Types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)
- TypeScript Handbook — [Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
- TypeScript Handbook — [Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
- TypeScript Handbook — [Template Literal Types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)
- TypeScript Handbook — [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
