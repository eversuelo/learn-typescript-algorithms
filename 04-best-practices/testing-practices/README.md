# Testing Practices — TDD, AAA Structure, Fakes over Mocks

> "Test behavior, not implementation. Tests should break when behavior breaks — and only then."

---

## 📖 What are these practices?

1. **TDD (Test-Driven Development)** — the Red → Green → Refactor loop:
   - 🔴 **Red**: write a small failing test for behavior that doesn't exist yet.
   - 🟢 **Green**: write the *simplest* code that makes it pass.
   - 🔵 **Refactor**: clean up with the test as your safety net. Repeat.
2. **AAA structure** — every test reads as three blocks: **Arrange** (set the stage), **Act** (one action), **Assert** (verify the outcome).
3. **Test doubles taxonomy**:
   - **Dummy** — fills a parameter, never used (`null as never`, an empty object).
   - **Stub** — returns canned answers (`{ findDiscountPercent: () => undefined }`).
   - **Fake** — a real, working, simplified implementation (`InMemoryCouponRepository`).
   - **Mock** — records calls so you can assert *how* it was talked to (`vi.fn()` + `toHaveBeenCalledWith`).

   **Why fakes usually beat mocks:** fakes let you assert on **observable outcomes** ("the total is 80"), while mocks tempt you to assert on **interactions** ("it called `findDiscountPercent` once with `'SAVE10'`") — coupling tests to internals so refactors break tests without breaking behavior. Reserve mocks for verifying side effects that *are* the behavior (e.g. "an email was sent").

---

## ❓ Why it matters

- Tests written *after* the code tend to test what the code *does*, not what it *should do* — TDD forces the requirement to exist first, and drives design (our cart got its `CouponRepository` port because a test demanded injectability).
- Bad tests are worse than no tests: implementation-detail tests fail on every harmless refactor (training the team to ignore red), and "it works" mega-tests fail without telling you *what* broke.
- AAA gives every test the same silhouette, so readers find the behavior under test in seconds.

---

## ✏️ How to apply

1. Next bug or feature: write the failing test FIRST. Watch it fail for the *right reason* before writing code.
2. Keep each test to **one behavior, one act**; name it after the behavior (`'merges quantities when the same SKU is added twice'`, never `'works'`).
3. Mark Arrange / Act / Assert (comments or blank lines) until the habit sticks.
4. Inject dependencies through small interfaces (ports) and reach for a **fake** first, a stub for trivial canned answers, and a mock only when the interaction *is* the requirement.
5. Assert on outcomes visible to the caller — not call counts, internal ordering, or JSON layout.

---

## 🚩 Code Smell Example

Here the **test files are the artifacts**. [`code-smell.test.ts`](./code-smell.test.ts) shows bad tests that still **pass** (smelly, not broken — that's the trap):

```typescript
// 🚩 mock-driven, implementation-detail test — never checks cart.total
expect(mockCoupons.findDiscountPercent).toHaveBeenCalledTimes(1);
expect(mockCoupons.findDiscountPercent).toHaveBeenCalledWith('SAVE10');

// 🚩 'it works' — eight unrelated assertions in one test
// 🚩 'discount stuff' — arrange/act/assert interleaved across TWO carts
```

---

## ✅ Best Practice

[`shopping-cart.ts`](./shopping-cart.ts) — a small domain class **built test-first** — and [`shopping-cart.test.ts`](./shopping-cart.test.ts), which narrates each Red → Green → Refactor cycle in comments, uses strict AAA, and demonstrates a **fake** (`InMemoryCouponRepository`) and a **stub** asserting on observable totals:

```typescript
// Arrange — the FAKE is configured with exactly what this test needs
const cart = new ShoppingCart(new InMemoryCouponRepository({ WELCOME20: 20 }));
cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 100, quantity: 1 });
// Act
const accepted = cart.applyCoupon('WELCOME20');
// Assert — observable outcome, not call counts
expect(accepted).toBe(true);
expect(cart.total).toBe(80);
```

---

## ▶️ How to Run

```bash
npm test    # runs shopping-cart.test.ts and code-smell.test.ts (all green)
npm run example -- 04-best-practices/testing-practices/shopping-cart.ts
```

---

## 📚 Further Reading

- Kent Beck — *Test-Driven Development: By Example*
- Martin Fowler — [Mocks Aren't Stubs](https://martinfowler.com/articles/mocksArentStubs.html) (the doubles taxonomy)
- Vladimir Khorikov — *Unit Testing Principles, Practices, and Patterns* (observable behavior vs implementation details)
