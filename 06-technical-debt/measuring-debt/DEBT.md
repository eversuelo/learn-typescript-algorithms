# Technical Debt Register

> A debt you wrote down is a decision. A debt you didn't is a surprise.

Sample register — copy this file into your project root and keep it next to the code.
Review it at the start of every planning cycle; close entries when paid.

**Quadrants** (Fowler): `deliberate/prudent`, `deliberate/reckless`, `inadvertent/prudent`, `inadvertent/reckless`.

---

## Open Entries

### DEBT-001 — Shipping cost function is complexity 10
- **Date incurred:** 2026-03-02
- **Location:** `06-technical-debt/measuring-debt/code-smell.ts` → `shippingCostSmell()`
- **Why incurred:** Peak-season pricing rules were added the night before Black Friday; we patched branches into the existing function instead of restructuring.
- **Quadrant:** deliberate / prudent — "we must ship now and we know the cost"
- **Interest we're paying:** every pricing change needs ~10 test cases re-verified; two pricing bugs traced here last quarter.
- **Paydown plan:** decompose into rate tables + pure helpers (see `measured.ts`); ratchet ESLint `complexity` rule to max 5 for this folder. Target: next sprint.

### DEBT-002 — Invoice module has no tests
- **Date incurred:** unknown (inherited with the acquisition codebase)
- **Location:** `06-technical-debt/characterization-tests/legacy-invoice.ts`
- **Why incurred:** original authors are gone; behavior includes quirks nobody can explain.
- **Quadrant:** inadvertent / reckless — "what's a test?"
- **Interest we're paying:** nobody dares touch invoicing; every change goes through manual QA for 2 days.
- **Paydown plan:** write characterization tests pinning current outputs (including the floor-rounding quirk) BEFORE any refactor. Owner: invoicing team. Target: this sprint.

### DEBT-003 — Report engine: legacy and modern implementations coexist
- **Date incurred:** 2026-05-10
- **Location:** `06-technical-debt/strangler-fig/report-facade.ts`
- **Why incurred:** strangler-fig migration in progress; summary is migrated, CSV export is not.
- **Quadrant:** deliberate / prudent — planned, time-boxed coexistence
- **Interest we're paying:** two implementations to keep in sync until CSV migrates.
- **Paydown plan:** migrate CSV next, run both paths in parallel for one release, then DELETE `legacy-report.ts`. Hard deadline: 2026-08-01 (coexistence must not become permanent).

---

## Closed Entries

### DEBT-000 — `any` types throughout the metrics client ✅ paid 2026-04-20
- **Quadrant:** inadvertent / prudent — "now we know how we should have typed it"
- **How it was paid:** enabled `// @ts-check` on the JS files first (see `03-advanced-typescript/js-interop`), fixed surfaced errors, then converted file-by-file.
