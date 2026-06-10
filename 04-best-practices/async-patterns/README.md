# Async Patterns — No Floating Promises, Parallelism, AbortController

> "A promise nobody awaits is a bug nobody sees."

---

## 📖 What are these patterns?

The handful of habits that make `async/await` code correct, not just pretty:

1. **No floating promises** — every promise is `await`ed, returned, or *explicitly* discarded with `void promise.catch(...)`. A call you forget to await keeps running after you "finished", and its rejection becomes an **unhandled rejection** (which crashes modern Node by default).
2. **try/catch placement** — a rejection is only catchable **where the `await` happens**. `try { doAsync() } catch` (no await) catches nothing.
3. **Sequential vs parallel** — `await` inside a loop serializes *independent* work. Start all promises first, then `await Promise.all(...)`.
4. **`Promise.all` vs `Promise.allSettled`** — `all` is fail-fast (one rejection rejects everything); `allSettled` always resolves with per-task `fulfilled`/`rejected` results, right for best-effort batches.
5. **Timeouts with `AbortController`** — pass an `AbortSignal` into the task so the underlying work is actually *cancelled*, instead of `Promise.race`-ing and leaving it running.

---

## ❓ Why it matters

- A floating promise breaks ordering guarantees ("checkout done" logs before the audit write finished) and loses errors entirely.
- A misplaced try/catch gives you *the illusion* of error handling — the code reads safe and isn't.
- Accidentally-serial awaits multiply latency by N: three independent 100 ms calls take 300 ms instead of 100 ms.
- Work without a timeout/cancel path piles up under load and leaks resources.

---

## ✏️ How to apply

1. Treat every promise-returning call as a decision: **await it, return it, or `void` it with a `.catch`**. (The `@typescript-eslint/no-floating-promises` lint rule automates this.)
2. Put `try/catch` around the `await`, in the function that can actually *do something* about the failure.
3. For independent tasks: `const results = await Promise.all(items.map(work))`. Keep the for-loop `await` only when iterations genuinely depend on each other.
4. Choose `allSettled` when partial success is acceptable, `all` when one failure invalidates the batch.
5. Thread an `AbortSignal` through long operations and wrap them with a `withTimeout` helper.

---

## 🚩 Code Smell Example

[`code-smell.ts`](./code-smell.ts) — three classics (all on local `setTimeout` fakes):

```typescript
writeAuditLog('checkout started');     // 🚩 floating — never awaited
try { writeAuditLog('forbidden'); }     // 🚩 rejects LATER, escapes the try
catch { /* never runs */ }
for (const sku of skus) {
  prices.push(await fetchPrice(sku));   // 🚩 serial: 3 × 100ms = 300ms
}
```

Run it and watch: the log order is wrong, the rejection escapes as `unhandledRejection`, and the "parallel" report takes ~300 ms.

---

## ✅ Best Practice

[`async-patterns.ts`](./async-patterns.ts) — the fixes:

```typescript
await writeAuditLog('checkout started');             // ✅ ordering guaranteed
try { await writeAuditLog('forbidden'); } catch {}   // ✅ caught at the await
await Promise.all(skus.map((sku) => fetchPrice(sku))); // ✅ ~100ms total
await withTimeout((signal) => fetchPrice(sku, signal), 30); // ✅ real cancellation
```

---

## ▶️ How to Run

```bash
npm run example -- 04-best-practices/async-patterns/code-smell.ts
npm run example -- 04-best-practices/async-patterns/async-patterns.ts
```

---

## 📚 Further Reading

- MDN — [`Promise.all`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all) / [`Promise.allSettled`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled) / [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- typescript-eslint — [`no-floating-promises`](https://typescript-eslint.io/rules/no-floating-promises/)
- Node.js docs — [Unhandled rejections](https://nodejs.org/api/process.html#event-unhandledrejection)
