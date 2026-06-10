# Characterization Tests

> "Legacy code is simply code without tests." — Michael Feathers

---

## 📖 What is a Characterization Test?

A **characterization test** pins down what legacy code *actually does* — not what the spec says, not what you think it should do. You run the code, write down its answers, and turn those answers into assertions. The full-system version of this is the **golden-master technique**: capture the current output wholesale (an invoice total, a generated report, a file) and diff every future run against that "golden" copy.

Crucially: **you pin the weird behavior too.** The rounding quirk, the negative total, the 50¢ fee on empty lines — if you don't know whether it's a bug or a feature, it gets pinned. Somebody downstream probably depends on it.

---

## ❓ Why it matters

Refactoring means changing structure **without changing behavior** — but with no tests, you have no way to know whether behavior changed. Characterization tests are the safety net you weave *before* stepping onto the wire. Without them, every "harmless cleanup" of legacy code is a gamble; with them, the test runner tells you within seconds whether you broke a 9-year-old invariant.

---

## ✏️ How to apply

The workflow is strict, and the order is the whole point:

1. **Pin** — write tests that assert the *current* outputs. Don't judge, just record. Get the expected values by running the code, not by doing the math yourself (the code's math may surprise you — that's the point).
2. **Refactor** — restructure freely: extract functions, name the magic numbers, flatten the conditionals.
3. **Green** — the refactored code must pass the *same* pinned suite, quirk-for-quirk. Run the suite against **both** implementations (see `describe.each` below) until they agree on everything.
4. **Only then change behavior deliberately** — now each quirk has a name and a test. Want to fix the floor-rounding? Update that one pin, in its own commit, with the stakeholders who depend on it informed.

> 💡 **If the legacy code is JavaScript**, add `// @ts-check` first — the compiler is a free characterization pass that surfaces hidden assumptions before you write a single test. See [03-advanced-typescript/js-interop](../../03-advanced-typescript/js-interop/), and the full migration playbook in [05-upgrade-projects/js-to-ts-incremental](../../05-upgrade-projects/js-to-ts-incremental/).

---

## 🚩 The Legacy Code

[`legacy-invoice.ts`](./legacy-invoice.ts) — nine years in production, zero tests, three surprises:

```typescript
if (opts.customerType === 'wholesale') {
  if (total > 500) {
    // SURPRISE: strictly greater than 500 — exactly 500.00 gets NO discount.
    // SURPRISE: Math.floor, not Math.round — always rounds AGAINST the customer.
    total = Math.floor(total * 0.9 * 100) / 100;
  }
}
```

[`characterization.test.ts`](./characterization.test.ts) pins it all — including the parts that look like bugs:

```typescript
it('FLOORS the wholesale discount — 555.55 × 0.9 yields 499.99, not 500.00 (PINNED)', () => {
  // We don't know if invoices in the wild depend on this. We pin it anyway.
  expect(calculate([{ sku: 'PALLET', quantity: 1, unitPrice: 555.55 }],
    { customerType: 'wholesale', state: 'TX' })).toBe(499.99);
});
```

---

## ✅ After Paying the Debt

[`refactored-invoice.ts`](./refactored-invoice.ts) — clean structure, named constants, and every quirk preserved *on purpose* with a comment explaining why. The test file runs every assertion against **both** implementations:

```typescript
const implementations: [name: string, calculate: Calculate][] = [
  ['legacy calculateInvoice', calculateInvoice],
  ['refactored calculateInvoiceRefactored', calculateInvoiceRefactored],
];

describe.each(implementations)('%s', (_name, calculate) => { /* same pins for both */ });
```

…plus an exhaustive grid test asserting the two agree on hundreds of generated inputs — the refactor is only "done" when legacy and new are indistinguishable.

---

## ▶️ How to Run

```bash
# Run the legacy and refactored implementations
npm run example -- 06-technical-debt/characterization-tests/legacy-invoice.ts
npm run example -- 06-technical-debt/characterization-tests/refactored-invoice.ts

# THE LESSON: the pinned suite, run against both implementations
npm test
```

---

## 📚 Further Reading

- Michael Feathers — *Working Effectively with Legacy Code* (Chapter 13: "I Need to Make a Change, but I Don't Know What Tests to Write")
- Martin Fowler — *Refactoring* ("the first step is always a solid suite of tests")
- Kent Beck — *Tidy First?* (separating structure changes from behavior changes)
