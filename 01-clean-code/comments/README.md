# Comments

> "Don't comment bad code — rewrite it." — Brian Kernighan & P. J. Plauger

---

## 📖 What is the clean approach to comments?

A comment is usually a **failure to express intent in code**: if you need to explain *what* the code does, the code should be rewritten until it explains itself. That said, a few kinds of comments genuinely earn their place:

- **WHY comments** — explain a non-obvious decision (a workaround, a regulation, a performance trick).
- **TSDoc on public APIs** — `/** ... */` blocks that power editor tooltips for your consumers.
- **Warnings of consequences** — "do not remove this wording without checking with billing".

Everything else — restating the code, changelogs, commented-out code — is noise.

---

## ❓ What happens if you ignore it?

Noise comments train readers to skip *all* comments, including the important ones. Redundant comments **rot**: the code changes, the comment doesn't, and now the file lies (`// multiply by 1.16` above code that multiplies by 1.21). Commented-out code scares everyone into keeping it forever — even though git remembers every deleted line.

Your code becomes **longer, misleading, and full of dead weight nobody dares to touch**.

---

## ✏️ How to apply

1. **Refactor first** — replace `// adds tax` + magic number with a `VAT_RATE` constant and a well-named function.
2. **Delete noise** — any comment that repeats the adjacent code goes.
3. **Delete commented-out code** — version control is the archive, not your source files.
4. **Keep WHY, not WHAT** — document decisions, regulations, and gotchas the code cannot express.
5. **Write TSDoc** (`@param`, `@returns`, `@remarks`) on every exported function — that's documentation, not noise.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) shows an invoice class buried in redundant comments, a changelog block, a stale (lying) comment, and commented-out code:

```typescript
// adds tax to the total
addTax(): void {
  // multiply total by 1.16 ← stale: the code says 1.21
  this.total = this.total * 1.21;
}

// Old implementation — "keeping it just in case" (it has been 5 years)
// addTax(): void {
//   const tax = this.total * 0.16;
//   ...
// }
```

**Problem:** the comments add zero information, one of them actively lies, and the dead code lives on because nobody dares delete it.

---

## ✅ Best Practice

[`comments.ts`](./comments.ts) makes the code self-documenting and keeps only the comments that earn their place:

```typescript
const VAT_RATE = 0.21; // the named constant replaces the "what is 1.21?" comment

/**
 * Calculates the gross total of an invoice (net amount + VAT).
 * @param invoice - The invoice with its net (pre-tax) amount.
 */
export function totalWithVat(invoice: InvoiceData): number { ... }

// WHY: we round with integer math because IEEE-754 floats make
// 0.1 + 0.2 !== 0.3 — and accountants do not appreciate that.
function roundToCents(amount: number): number { ... }
```

The names narrate the *what*; the remaining comments explain the *why*.

---

## ▶️ How to Run

```bash
# Run the code smell (noisy and dead comments)
npm run example -- 01-clean-code/comments/code-smell.ts

# Run the self-documenting version
npm run example -- 01-clean-code/comments/comments.ts
```

---

## 📚 Further Reading

- Robert C. Martin — _Clean Code_, Chapter 4: "Comments"
- TSDoc — [tsdoc.org](https://tsdoc.org/) (the standard for TypeScript doc comments)
- Jeff Atwood — [Coding Without Comments](https://blog.codinghorror.com/coding-without-comments/)
