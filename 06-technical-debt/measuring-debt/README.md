# Measuring Technical Debt

> "You can't manage what you can't measure." — and debt you can't see never gets budget to fix.

---

## 📖 What is Measuring Debt?

Technical debt is invisible by default — it lives in friction, not in any dashboard. **Measuring debt** means turning that friction into numbers and artifacts the whole team (including non-engineers) can see:

1. **Cyclomatic complexity** — count the independent paths through a function.
2. **ESLint as a ratchet** — lock in "no new violations," then tighten.
3. **Fowler's debt quadrants** — classify *how* the debt was incurred.
4. **A `DEBT.md` register** — write the debt down, with a paydown plan.

---

## ❓ Why it matters

Unmeasured debt produces two failure modes: teams that ignore debt until velocity collapses, and teams that declare "rewrite everything" wars they cannot win. Measurement enables the middle path — visible, prioritized, incremental paydown. A complexity number turns "this function feels scary" into "this function has 10 paths and needs ~10 tests"; a register turns hallway grumbling into a planning-meeting line item.

---

## ✏️ How to apply

1. **Count paths.** Complexity = 1 + the number of branch points (`if`, `else if`, `case`, `&&`, `||`, `?:`, loops). Anything above ~10 is a refactoring candidate; each helper after decomposition should score ≤ 3-5.
2. **Install the ratchet.** Add ESLint's [`complexity`](https://eslint.org/docs/latest/rules/complexity) rule (and friends like `max-depth`, `max-lines-per-function`) as **`warn`** first — measure without blocking. Then:
   - freeze the current count (no NEW violations allowed — fail CI if the number grows),
   - promote to **`error`** folder-by-folder as you clean each one,
   - never loosen the ratchet. It only turns one way.
3. **Classify with the quadrants** (Fowler). Two axes — *deliberate vs. inadvertent* and *prudent vs. reckless*:

   |  | **Prudent** | **Reckless** |
   |---|---|---|
   | **Deliberate** | "Ship now, we know the cost, plan to pay" | "We don't have time for design" |
   | **Inadvertent** | "Now we know how we *should* have done it" | "What's layering?" |

   Prudent-deliberate debt is a tool. Reckless debt is just damage.
4. **Keep a register.** Every entry: date, location, why incurred, quadrant, interest being paid, paydown plan with an owner and a date. Review it every planning cycle.

---

## 🚩 The Legacy Code

[`code-smell.ts`](./code-smell.ts) — a shipping-cost function with **cyclomatic complexity 10**, every decision point numbered:

```typescript
export function shippingCostSmell(req: ShippingRequest): number {
  let cost = 0;
  if (req.destination === 'international') {   // decision 1
    cost = 25;
    if (req.weightKg > 20) {                   // decision 2
      cost += 40;
    } else if (req.weightKg > 5) {             // decision 3
  // ... 6 more decisions ...
  // Complexity: 1 + 9 decisions = 10.
```

**Problem:** testing every path needs ~10 cases for one function; reading it means holding five concerns (destination, weight, express, tier, fragility) in your head at once.

---

## ✅ After Paying the Debt

[`measured.ts`](./measured.ts) — the same rules decomposed; each piece is trivially simple and the orchestrator has **zero branches**:

```typescript
export function shippingCost(req: ShippingRequest): number {
  const cost =
    baseCost(req) * expressMultiplier(req) * TIER_MULTIPLIER[req.memberTier] +
    fragileSurcharge(req);
  return Math.round(cost * 100) / 100;
}
```

Note the loyalty branches became **data** (`TIER_MULTIPLIER`) — a lookup table has complexity 1.

And the third artifact: [`DEBT.md`](./DEBT.md) — a realistic debt register template with open and closed entries, each tagged with its quadrant and paydown plan.

---

## ▶️ How to Run

```bash
# The complexity-10 function
npm run example -- 06-technical-debt/measuring-debt/code-smell.ts

# The decomposed version (same outputs)
npm run example -- 06-technical-debt/measuring-debt/measured.ts

# Run the section's tests
npm test
```

---

## 📚 Further Reading

- Martin Fowler — *Refactoring*; and his bliki entries [TechnicalDebtQuadrant](https://martinfowler.com/bliki/TechnicalDebtQuadrant.html) and [TechnicalDebt](https://martinfowler.com/bliki/TechnicalDebt.html)
- Michael Feathers — *Working Effectively with Legacy Code*
- Kent Beck — *Tidy First?* (the economics of when to tidy)
