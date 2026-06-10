# 06 — Technical Debt

How to identify, measure, and pay down technical debt — safely, incrementally, and with tests as your safety net.

Every lesson pairs a **❌ legacy/smelly version** with a **✅ refactored version**, and the debt-payment lessons include the tests that make the refactoring safe.

---

## 🗺️ Subtopics

| # | Topic | What you'll learn |
|---|-------|-------------------|
| 1 | [Identifying Smells](./identifying-smells/) | Long method, feature envy, primitive obsession, shotgun surgery |
| 2 | [Measuring Debt](./measuring-debt/) | Complexity, ESLint as a ratchet, Fowler's debt quadrants, keeping a DEBT.md register |
| 3 | [Characterization Tests](./characterization-tests/) | Pin current behavior with tests *before* touching legacy code (Feathers); golden-master technique |
| 4 | [Strangler Fig](./strangler-fig/) | Incrementally replace a legacy module behind a facade — old and new coexisting |
| 5 | [Boy Scout Rule](./boy-scout-rule/) | Small, safe refactorings (extract function, rename, guard clauses) done with tests green |

---

## 🔗 Where this connects — paying debt with TypeScript

- [03-advanced-typescript/js-interop](../03-advanced-typescript/js-interop/) — mixing TS into a JS codebase is one of the most effective debt-paydown tools: types surface hidden bugs.
- [05-upgrade-projects/js-to-ts-incremental](../05-upgrade-projects/js-to-ts-incremental/) — the step-by-step migration playbook.
- [04-best-practices/testing-practices](../04-best-practices/testing-practices/) — the testing vocabulary used throughout this section.
