# Naming

> "You should name a variable using the same care with which you name a first-born child." — Robert C. Martin

---

## 📖 What is good naming?

**Good naming** means choosing identifiers that reveal intent: a reader should understand *what* a variable holds, *what* a function does, and *why* it exists — without opening its implementation. In practice that means:

- **Intention-revealing names** — `daysSinceModification`, not `dsm`.
- **No abbreviations or Hungarian notation** — TypeScript already knows `strName` is a string; the prefix is noise.
- **Searchable names** — you can grep for `MAX_CLASSES_PER_STUDENT`, but not for `6` or `t`.
- **One word per concept** — pick `get`, or `fetch`, or `retrieve`… and use it everywhere.

---

## ❓ What happens if you ignore it?

Every cryptic name is a small tax charged to **every future reader**. Abbreviations force decoding, Hungarian prefixes lie when types change, and magic numbers can't be found or safely updated. Mixing `getUser` / `fetchUser` / `retrieveUser` makes readers hunt for behavioral differences that don't exist.

Your code becomes **slower to read, riskier to change, and impossible to search**.

---

## ✏️ How to apply

1. **Name by intent, not by mechanics** — describe the role (`filesToDelete`), not the type (`arrFiles`).
2. **Ban single letters and abbreviations** outside tiny loop scopes.
3. **Replace magic numbers** with named constants you can search for.
4. **Audit your vocabulary** — one verb per concept across the codebase.
5. **Rename fearlessly** — modern editors make renaming free; unclear names are not.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) shows an order module written with Hungarian notation, abbreviations, magic numbers, and three different verbs for the same operation:

```typescript
interface ODt {
  iId: number;      // "i" for integer — the type system already knows
  strCstNm: string; // "string customer name"… you had to decode that
  bPd: boolean;     // paid? pending? processed?
}

function calcT(o: ODt): number { ... } // try grepping for "t"
function getOrd(id: number): ODt { ... }
function fetchOrdr(id: number): ODt { ... }   // same concept,
function retrieveO(id: number): ODt { ... }   // three different verbs
```

**Problem:** every name must be mentally decoded, nothing is searchable, and the inconsistent vocabulary suggests differences that don't exist.

---

## ✅ Best Practice

[`naming-conventions.ts`](./naming-conventions.ts) is a bad → good exercise that refactors cryptic names into self-descriptive English ones:

```typescript
// Bad
const dsm = 12;  // Days since modification
const max = 6;   // Max classes per student

// Better
const daysSinceModification = 12;
const maxClassesPerStudent = 6;

// Bad: redundant class prefixes/suffixes        // Better
class UserImplementation { }                     class User { }
interface IUser { }                              interface User { }
```

Each name now **explains itself** — no comment, no decoding, no guessing.

---

## ▶️ How to Run

```bash
# Run the code smell (cryptic names)
npm run example -- 01-clean-code/naming/code-smell.ts

# Run the bad → good naming exercise
npm run example -- 01-clean-code/naming/naming-conventions.ts
```

---

## 📚 Further Reading

- Robert C. Martin — _Clean Code_, Chapter 2: "Meaningful Names"
- Martin Fowler — [TwoHardThings](https://martinfowler.com/bliki/TwoHardThings.html) ("naming things" is one of them)
- Wikipedia — [Hungarian notation](https://en.wikipedia.org/wiki/Hungarian_notation) (and why it aged badly)
