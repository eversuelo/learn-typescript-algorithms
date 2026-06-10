# The Boy Scout Rule

> "Leave the campground cleaner than you found it." — applied to code by Robert C. Martin; the discipline behind it is Kent Beck's *Tidy First?*

---

## 📖 What is the Boy Scout Rule?

**Always leave the code a little better than you found it.** Not rewritten — *a little better*: one extracted function, one honest rename, one flattened conditional, one deleted block of dead code. Each improvement is a **micro-refactoring**: so small it cannot reasonably break anything, and verified anyway by a test suite that stays green between every step.

---

## ❓ Why it matters

Codebases don't rot in big events; they rot one rushed edit at a time. The boy scout rule is the counter-force — improvement compounds the same way debt does. And micro beats grand:

- **Grand rewrites need permission, budget, and a miracle.** Micro-refactorings ride along with the work you were already doing.
- **A 5-line diff is reviewable.** A 500-line "cleanup" PR gets rubber-stamped or rejected — both bad.
- **Tiny steps are instantly revertible.** When a micro-refactor breaks a test, `git revert` costs you two minutes, not two weeks.
- **It scales to the whole team.** Ten people each tidying one function a day outpaces any heroic refactoring project.

---

## ✏️ How to apply — the discipline

The rule only works with discipline. The loop:

1. **Confirm the safety net.** Tests cover the code you're about to touch and they're green. No tests? Write [characterization tests](../characterization-tests/) first — that *is* your boy-scout contribution for today.
2. **Pick ONE tiny refactoring** (guard clauses, extract function, rename, delete dead code).
3. **Make the change. Run the tests. Green?**
4. **Commit.** One refactoring per commit, message naming the refactoring ("extract calculateSubtotal"). Never mix tidying and behavior change in one commit (*Tidy First?*'s core rule).
5. Red instead of green? **Revert, don't debug.** A micro-refactor too tricky to redo is two smaller ones.

> 💡 The safety net is the lesson: see [04-best-practices/testing-practices](../../04-best-practices/testing-practices/) for the testing vocabulary, and note how `boy-scout.test.ts` below runs ONE suite against BOTH versions. If the messy code you found is JavaScript, the cheapest tidy-up of all is `// @ts-check` — see [03-advanced-typescript/js-interop](../../03-advanced-typescript/js-interop/).

---

## 🚩 The Legacy Code

[`before-checkout.ts`](./before-checkout.ts) — works fine, reads terribly:

```typescript
export function chk(c: Customer, its: LineItem[], cd?: string): number {
  if (its) {
    if (its.length > 0) {
      let t = 0;
      // ... three levels deep, single letters everywhere ...
      // gift wrap was removed from the product in 2019,
      // but everyone is too scared to delete this block
      const giftWrap = false;
      if (giftWrap) { t = t + 2.5; }
```

---

## ✅ After Paying the Debt

[`after-checkout.ts`](./after-checkout.ts) — the same behavior after **four labelled micro-refactorings**, each one commit, tests green between each:

```typescript
export function checkout(customer: Customer, items: LineItem[], couponCode?: string): number {
  // step 1: guard clauses — the happy path is no longer indented three deep
  if (!items || items.length === 0) throw new Error('no items');

  // step 2: extract function (calculateSubtotal, applyCoupon, applyMemberDiscount)
  const subtotal = calculateSubtotal(items);
  const afterCoupon = applyCoupon(subtotal, couponCode);
  // step 3: rename for clarity — chk → checkout, t → meaningful names
  const total = applyMemberDiscount(afterCoupon, customer);
  return Math.round(total * 100) / 100;
  // step 4: remove dead code — version control remembers; the codebase doesn't have to
}
```

[`boy-scout.test.ts`](./boy-scout.test.ts) is the proof: the **same suite** runs against `chk` and `checkout` via `describe.each`, plus a grid test asserting the two agree on every combination of cart, customer, and coupon.

---

## ▶️ How to Run

```bash
# Before and after — identical outputs
npm run example -- 06-technical-debt/boy-scout-rule/before-checkout.ts
npm run example -- 06-technical-debt/boy-scout-rule/after-checkout.ts

# THE LESSON: one suite, both versions, all green
npm test
```

---

## 📚 Further Reading

- Kent Beck — *Tidy First?* (the entire book is this lesson: tiny tidyings, separated from behavior change)
- Martin Fowler — *Refactoring* (Extract Function, Rename Variable, Replace Nested Conditional with Guard Clauses, Remove Dead Code)
- Michael Feathers — *Working Effectively with Legacy Code*
