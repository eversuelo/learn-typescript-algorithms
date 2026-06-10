# Identifying Code Smells

> "A code smell is a surface indication that usually corresponds to a deeper problem in the system." — Martin Fowler

---

## 📖 What is a Code Smell?

A **code smell** is not a bug. Smelly code compiles, passes tests, and ships. A smell is a *hint* — a structural pattern that experience says will make the next change slower, riskier, or more painful than it should be. Smells are how technical debt *looks* when you read the code.

This lesson catalogs four of the most common smells: **Long Method**, **Feature Envy**, **Primitive Obsession**, and **Shotgun Surgery** — each paired with the named refactoring that cures it.

---

## ❓ Why it matters

You cannot pay down debt you cannot see. Naming smells gives your team a shared vocabulary: "this is Shotgun Surgery" is a diagnosis with a known treatment, instead of a vague "this code feels bad." Once a smell has a name, its cure has a name too — and a chapter in Fowler's *Refactoring*.

---

## ✏️ How to apply

1. **Read for friction, not bugs** — where do changes always take longer than expected?
2. **Name the smell** — match the symptom to the catalog (table below).
3. **Look up the cure** — every classic smell has one or more named refactorings.
4. **Pin behavior with tests first** — see [characterization-tests](../characterization-tests/).
5. **Apply the refactoring in tiny steps**, tests green between each — see [boy-scout-rule](../boy-scout-rule/).
6. **Record what you can't fix today** in a debt register — see [measuring-debt](../measuring-debt/).

---

## 🗂️ The Smell Table

| Smell | Symptoms | Cure (refactoring) | Where the cure is taught |
|-------|----------|--------------------|--------------------------|
| **Long Method** | One function validates, computes, formats; you scroll to read it; comments mark "sections" | Extract Function | [boy-scout-rule](../boy-scout-rule/) — step 2 |
| **Feature Envy** | A method reads another object's fields more than its own | Move Method | this lesson — `refactored.ts`, Cure 2 |
| **Primitive Obsession** | `string`/`number` for money, emails, IDs; the same validation repeated at every call site | Replace Primitive with Value Object | this lesson — `refactored.ts`, Cure 3 |
| **Shotgun Surgery** | One conceptual change (a tax rate, a format) forces edits in many files | Move Function / Consolidate into one module | this lesson — `refactored.ts`, Cure 4; facade variant in [strangler-fig](../strangler-fig/) |

---

## 🚩 The Legacy Code

[`smell-catalog.ts`](./smell-catalog.ts) — all four smells, clearly labelled. A taste of Shotgun Surgery:

```typescript
export function quoteWithTaxSmell(subtotal: number): number {
  return subtotal * 1.0825; // tax rate copy #1
}
export function receiptWithTaxSmell(subtotal: number): string {
  return `Total incl. tax: $${(subtotal * 1.0825).toFixed(2)}`; // copy #2
}
export function refundWithTaxSmell(subtotal: number): number {
  return -(subtotal * 1.0825); // copy #3 — change the rate, edit 3 places
}
```

**Problem:** the code *works* — that is exactly why it survives. The cost only appears when the tax rate changes and someone updates two of the three copies.

---

## ✅ After Paying the Debt

[`refactored.ts`](./refactored.ts) — each smell cured by its named refactoring:

```typescript
export const SALES_TAX_RATE = 0.0825; // ONE place

export function withTax(subtotal: number): number {
  return subtotal * (1 + SALES_TAX_RATE);
}
```

Same behavior, radically cheaper to change.

---

## ▶️ How to Run

```bash
# The smelly version (it works! that's the trap)
npm run example -- 06-technical-debt/identifying-smells/smell-catalog.ts

# The cured version
npm run example -- 06-technical-debt/identifying-smells/refactored.ts

# Run the section's tests
npm test
```

---

## 📚 Further Reading

- Martin Fowler — *Refactoring: Improving the Design of Existing Code* (the smell catalog, Chapter 3)
- Michael Feathers — *Working Effectively with Legacy Code*
- Kent Beck — *Tidy First?*
