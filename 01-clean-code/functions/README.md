# Functions

> "Functions should do one thing. They should do it well. They should do it only." — Robert C. Martin

---

## 📖 What are clean functions?

**Clean functions** are small, do exactly one thing, and sit at a single level of abstraction. The rules of thumb:

- **Small** — if you need a comment to separate "sections", each section wants to be its own function.
- **Do one thing** — validate, *or* calculate, *or* notify. Not all three.
- **Max ~3 parameters** — beyond that, group them into an **options object** with named fields.
- **No boolean flag arguments** — `process(order, true)` means the function does two things; split it.
- **Command–query separation (CQS)** — a function either *returns data* (query) or *performs an effect* (command), never both.

---

## ❓ What happens if you ignore it?

Long multi-purpose functions can't be tested in isolation, and every call site becomes a riddle: `processOrder(order, true, 0.1, false, 'EUR', true)` — which `true` is which? Boolean flags double the paths through the function, and hidden side effects inside "calculation" code make callers afraid to call anything twice.

Your code becomes **untestable, unreadable at the call site, and full of accidental side effects**.

---

## ✏️ How to apply

1. **Extract until you drop** — every "section comment" inside a function is a function trying to escape.
2. **Replace flag arguments** with two well-named functions or an explicit options field.
3. **Bundle 4+ parameters** into a typed options object — call sites become self-documenting.
4. **Separate commands from queries** — compute the total in one function, send the email in another.
5. **Name functions with verbs** that state the single thing they do: `calculateSubtotal`, `sendInvoiceEmail`.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) shows one function that validates, calculates, applies flags, and sends email — all behind six positional parameters:

```typescript
function processOrder(
  order: Order,
  applyDiscount: boolean, // flag → the function does two things
  discountRate: number,
  sendEmail: boolean,     // another flag, another hidden branch
  currency: string,
  isPriority: boolean,
): number { ... }

processOrder(order, true, 0.1, false, 'EUR', true); // which true is which?
```

**Problem:** four responsibilities in one body, unreadable call sites, and a query (`returns number`) that secretly performs a command (sends email).

---

## ✅ Best Practice

[`functions.ts`](./functions.ts) splits the work into small single-purpose functions, takes an options object, and separates query from command:

```typescript
function calculateTotal(order: Order, options: PricingOptions = {}): number {
  assertHasItems(order);
  let total = calculateSubtotal(order);
  ...
}

const total = calculateTotal(order, { discountRate: 0.1, priorityShipping: true });
sendInvoiceEmail(order, total, 'EUR'); // emailing is an explicit, separate decision
```

Each function **does one thing**, and the call site reads like a sentence.

---

## ▶️ How to Run

```bash
# Run the code smell (giant flag-driven function)
npm run example -- 01-clean-code/functions/code-smell.ts

# Run the clean implementation
npm run example -- 01-clean-code/functions/functions.ts
```

---

## 📚 Further Reading

- Robert C. Martin — _Clean Code_, Chapter 3: "Functions"
- Martin Fowler — [FlagArgument](https://martinfowler.com/bliki/FlagArgument.html)
- Martin Fowler — [CommandQuerySeparation](https://martinfowler.com/bliki/CommandQuerySeparation.html)
