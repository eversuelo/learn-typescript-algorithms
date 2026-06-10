# DRY — Don't Repeat Yourself

> "Every piece of knowledge must have a single, unambiguous, authoritative representation within a system." — Andy Hunt & Dave Thomas, _The Pragmatic Programmer_

---

## 📖 What is DRY (really)?

**DRY is about knowledge, not text.** Two code blocks violate DRY only when they encode the **same piece of knowledge** — the same business rule, the same algorithm — so that a change to the rule forces you to edit multiple places.

The flip side is just as important: **incidental duplication** is code that merely *looks alike* today but represents *different* knowledge that will change for different reasons. De-duplicating it couples unrelated concepts — that's when DRY is **wrong**.

In TypeScript, the cleanest way to remove real duplication is often a small **generic function** that captures the shared mechanics while each caller keeps its own meaning.

---

## ❓ What happens if you ignore it?

With knowledge duplication, every rule change becomes a scavenger hunt — and you *will* miss a copy: the VAT rate gets updated in two of three places and credit notes quietly use last year's tax. With over-zealous DRY, two teams end up sharing one `MIN_LENGTH` constant and the security audit that bumps password length accidentally breaks username validation.

Your code becomes either **inconsistent (missed copies)** or **entangled (false sharing)** — both are bugs waiting to happen.

---

## ✏️ How to apply

1. **Ask "is this the same knowledge?"** before extracting — would these two places *always* change together?
2. **If yes, extract once**: a named constant for the rule, a generic helper (`sumBy<T>`) for the mechanics.
3. **If no, leave the duplication alone** — give each copy its own well-named constant so the difference is documented.
4. **Prefer generics over copy-paste** when the logic is identical but the element type differs.
5. **Apply the Rule of Three** — tolerate a second occurrence; refactor when the third appears and the pattern is proven.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) copy-pastes the "sum lines, apply VAT" rule into three functions — and one copy is already stale:

```typescript
function calculateInvoiceTotal(lines: InvoiceLine[]): number {
  let total = 0;
  for (const line of lines) total += line.unitPrice * line.quantity;
  return total * 1.21; // VAT hardcoded — copy #1
}

function calculateCreditNoteTotal(lines: InvoiceLine[]): number {
  ...
  return -(total * 1.16); // copy #3 — STALE: still uses the old VAT rate!
}
```

**Problem:** one business rule lives in three places; when it changed, somebody missed a copy and credit notes now compute the wrong tax.

---

## ✅ Best Practice

[`dry.ts`](./dry.ts) extracts the shared knowledge into one generic helper and one VAT rule — and deliberately keeps incidental duplication apart:

```typescript
function sumBy<T>(items: readonly T[], selectAmount: (item: T) => number): number {
  return items.reduce((sum, item) => sum + selectAmount(item), 0);
}

const VAT_RATE = 0.21; // the rule lives in exactly ONE place

// When DRY is WRONG: same value, DIFFERENT knowledge — do not merge
const MIN_PASSWORD_LENGTH = 8; // security policy — may become 12 next audit
const MIN_USERNAME_LENGTH = 8; // product decision — may become 3 next sprint
```

Real duplication is gone; unrelated rules stay **free to evolve apart**.

---

## ▶️ How to Run

```bash
# Run the code smell (copy-pasted business rule)
npm run example -- 01-clean-code/dry/code-smell.ts

# Run the clean implementation
npm run example -- 01-clean-code/dry/dry.ts
```

---

## 📚 Further Reading

- Andy Hunt & Dave Thomas — _The Pragmatic Programmer_, "The Evils of Duplication"
- Sandi Metz — [The Wrong Abstraction](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction) ("duplication is far cheaper than the wrong abstraction")
- Martin Fowler — [Rule of Three / Refactoring](https://refactoring.com/) on when to extract
