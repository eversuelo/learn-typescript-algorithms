# Design Patterns — Factory, Strategy, Adapter, Observer in Idiomatic TypeScript

> "Design patterns are not about classes — they're about the problems they solve. In TypeScript, the solution is often a union type and a plain function." 

---

## 📖 What are these patterns?

The four GoF (Gang of Four) patterns with the highest value-per-line in everyday TypeScript:

| Pattern | Intent (one line) | File |
|---------|-------------------|------|
| **Factory** | Centralize *how* variants are constructed; callers ask by name and depend only on the interface | [`factory.ts`](./factory.ts) |
| **Strategy** | Make algorithms interchangeable values so behavior is *selected*, not `switch`ed | [`strategy.ts`](./strategy.ts) |
| **Adapter** | Wrap an incompatible interface so client code can use it through the interface it *wants* | [`adapter.ts`](./adapter.ts) |
| **Observer** | Let a subject *push* changes to subscribers instead of everyone polling it | [`observer.ts`](./observer.ts) |

A note before the catalog: **in TypeScript, plain functions and union types often beat class-heavy pattern implementations.** A `Record<Variant, (input) => output>` *is* the Strategy pattern; a function returning an interface *is* a Factory. Reach for classes only when strategies carry state or several related methods. The files here show the idiomatic middle ground.

---

## ❓ Why it matters

All four patterns attack the same enemy: **code that must be edited in N places when one thing changes.**

- A `switch (carrier)` copy-pasted into `cost()`, `eta()`, and `trackingUrl()` means every new carrier touches three functions (and you *will* miss one).
- Inline interface-conversion hacks (`Math.round(amount * 100)` at every call site) duplicate fragile logic — the shared [`code-smell.ts`](./code-smell.ts) shows one call site that forgot the `Math.round` and ships fractional cents.
- Manual change-polling forces every watcher to keep shadow state and forces the subject to know all its watchers.

---

## ✏️ How to apply (per pattern)

### 1. Factory — [`factory.ts`](./factory.ts)

**Intent:** one place knows how to build each variant; clients receive a ready `Notifier` and never name a concrete class.

**When to use:** construction is non-trivial (config, templates, API clients), the variant is chosen at runtime from data ('email' from user preferences), or you want call sites decoupled from concrete classes.

**When NOT to:** if `new Thing()` is all there is, a factory is ceremony. Don't build `AbstractNotifierFactoryProvider` — in TS a `Record<Channel, () => Notifier>` with `satisfies` gives you compile-time exhaustiveness (add a channel to the union and the map errors until you handle it).

### 2. Strategy — [`strategy.ts`](./strategy.ts)

**Intent:** each algorithm variant is a value implementing one interface; the context calls the interface and never inspects a type tag.

**When to use:** the same `switch`/`if-else` chain on a "kind" appears in more than one function; you need to swap behavior at runtime; you want to add variants without modifying existing code (Open/Closed).

**When NOT to:** one small switch in one place is *fine* — TypeScript even gives you exhaustiveness checking on it. And when the strategy is a single function, skip the interface: **a function map is the Strategy pattern** (`discountStrategies` in the file). Classes earn their keep only when strategies have state or multiple cohesive methods.

### 3. Adapter — [`adapter.ts`](./adapter.ts)

**Intent:** define the interface your app *wants* (`PaymentProcessor`), then write one class/function that translates to the interface you're *stuck with* (`LegacyPaymentGateway`'s cents + uppercase codes).

**When to use:** third-party SDKs, legacy modules you can't change, or insulating your domain from a vendor so you can swap vendors later. All impedance-matching (rounding, casing, unit conversion) gets one tested home.

**When NOT to:** don't adapt interfaces you own — just change them. And don't pre-build adapters for vendors you *might* switch to someday (YAGNI); add the adapter when the second implementation actually arrives.

### 4. Observer — [`observer.ts`](./observer.ts)

**Intent:** subscribers register callbacks with a subject; the subject notifies them on change. Inverts the dependency: the ticker doesn't know its dashboards.

**When to use:** one change must fan out to several independent reactions (UI redraw, alerting, audit log), especially when the set of reactions grows over time.

**When NOT to:** for a single, fixed callback, just take a callback parameter. Beware observer *overuse*: long chains of "X notifies Y notifies Z" make control flow invisible and debugging painful. In Node, consider the built-in `EventEmitter`; in front-end code, your framework's reactivity usually already *is* this pattern — don't hand-roll a second one.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) — one file, three sections, three problems:

```typescript
// Factory/Strategy problem: the SAME switch in cost, eta, AND trackingUrl
switch (carrier) { case 'ups': ...; case 'fedex': ...; case 'dhl': ...; }

// Adapter problem: conversion inlined per call site — one forgot Math.round
legacyGateway.makePayment(amount * 100, currency.toUpperCase()); // 1998.9999999999998

// Observer problem: every watcher polls and diffs its own shadow copy
if (stock.price !== lastSeenByDashboard) { ... } // and the subject grows per watcher
```

---

## ✅ Best Practice

One file per pattern, each runnable and 50–100 lines: [`factory.ts`](./factory.ts), [`strategy.ts`](./strategy.ts), [`adapter.ts`](./adapter.ts), [`observer.ts`](./observer.ts). Each fixes its section of the smell: variants live in one exhaustively-checked map, the cents conversion has exactly one home, and watchers subscribe instead of polling.

---

## ▶️ How to Run

```bash
npm run example -- 04-best-practices/design-patterns/code-smell.ts
npm run example -- 04-best-practices/design-patterns/factory.ts
npm run example -- 04-best-practices/design-patterns/strategy.ts
npm run example -- 04-best-practices/design-patterns/adapter.ts
npm run example -- 04-best-practices/design-patterns/observer.ts
```

---

## 📚 Further Reading

- Gamma, Helm, Johnson, Vlissides — *Design Patterns: Elements of Reusable Object-Oriented Software* (the GoF book)
- [Refactoring.Guru — Design Patterns in TypeScript](https://refactoring.guru/design-patterns/typescript)
- Peter Norvig — *Design Patterns in Dynamic Languages* (why many patterns dissolve into language features)
