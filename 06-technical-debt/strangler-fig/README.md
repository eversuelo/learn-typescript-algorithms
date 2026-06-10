# Strangler Fig

> "Gradually create a new system around the edges of the old, letting it grow slowly over several years until the old system is strangled." — Martin Fowler, *StranglerFigApplication*

---

## 📖 What is the Strangler Fig pattern?

The strangler fig is a tree that germinates in the canopy of a host tree, sends roots down around its trunk, and over years grows until the host dies inside it — while the forest never loses a tree. The **Strangler Fig pattern** does the same to legacy code: a **facade** becomes the only entry point, and behind it a **per-feature router** sends each call to either the legacy implementation or its modern replacement. Features migrate one at a time; old and new coexist; consumers never notice.

---

## ❓ Why it matters

Big-bang rewrites fail for predictable reasons:

- **The legacy system doesn't freeze** — business keeps changing it while you rewrite, so you chase a moving target.
- **Value arrives only at the end** — months (or years) of investment with zero shipped benefit, which makes the project the first thing cut.
- **The risk is all-or-nothing** — one giant cutover day, no rollback story, and the quirks you didn't know about (see [characterization-tests](../characterization-tests/)) all detonate at once.

The strangler fig inverts all three: the system keeps shipping, each migrated feature delivers value immediately, and rollback is flipping one route entry back to `'legacy'`.

---

## ✏️ How to apply — the migration checklist

1. **Build the facade first.** Define the interface consumers need (`ReportService`), route *everything* to legacy, and move all consumers onto the facade. Behavior change so far: zero.
2. **Pin behavior** with characterization tests through the facade (golden master — see [characterization-tests](../characterization-tests/)).
3. **Pick ONE feature** — smallest or highest-pain first. Re-implement it in the modern module.
4. **Prove equivalence**: a test asserting legacy and modern outputs are byte-for-byte identical.
5. **Flip the route** for that feature to `'modern'`. Ship it. Keep the legacy path for instant rollback.
6. **Repeat** for the next feature.
7. **Delete the legacy branch** — only when: every feature is routed to modern, it has soaked in production for at least one release, no consumer imports the legacy module directly, and the rollback window has expired. *Deleting is mandatory* — a fig that never finishes strangling is just two systems forever (track it in your [DEBT.md register](../measuring-debt/DEBT.md)).

> 💡 This pattern is also the backbone of JS→TS migrations: put a typed facade in front of untyped JS modules and strangle them file-by-file — see [05-upgrade-projects/js-to-ts-incremental](../../05-upgrade-projects/js-to-ts-incremental/) and [03-advanced-typescript/js-interop](../../03-advanced-typescript/js-interop/).

---

## 🚩 The Legacy Code

[`legacy-report.ts`](./legacy-report.ts) — string concatenation, manual loops, mutable accumulators. It works, and callers depend on its exact output.

[`report-facade.ts`](./report-facade.ts) shows the **mid-migration state** — the most interesting moment of the pattern:

```typescript
// The routing table IS the migration status.
export const DEFAULT_ROUTES: Record<ReportFeature, Implementation> = {
  summary: 'modern', // ✅ migrated 2026-05 — legacy path kept for rollback
  csv: 'legacy', //     ⏳ next on the list
};
```

---

## ✅ After Paying the Debt

[`modern-report.ts`](./modern-report.ts) — the migrated `summary` feature, pure and declarative. Note what's *missing*: there is no modern `csv` yet, on purpose — the new module only contains what has been consciously migrated and verified.

[`strangler-fig.test.ts`](./strangler-fig.test.ts) proves the three invariants:

```typescript
it('modern summary matches legacy summary byte-for-byte', () => {
  expect(buildModernSummary(sales)).toBe(legacy.buildSummary(sales));
});

it('flipping the route is observable by NOBODY (instant rollback works)', () => {
  expect(routedToModern.summary(sales)).toBe(rolledBack.summary(sales));
});
```

---

## ▶️ How to Run

```bash
# Watch the facade serve one feature from modern, one from legacy
npm run example -- 06-technical-debt/strangler-fig/report-facade.ts

# The invariant tests: both paths correct, migration invisible
npm test
```

---

## 📚 Further Reading

- Martin Fowler — [StranglerFigApplication](https://martinfowler.com/bliki/StranglerFigApplication.html) and *Refactoring*
- Michael Feathers — *Working Effectively with Legacy Code* (seams — the facade is a seam you build on purpose)
- Kent Beck — *Tidy First?*
