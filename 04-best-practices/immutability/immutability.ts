// ✅ Best Practice: immutable data, pure updates.
// - `readonly` / `Readonly<T>` / `ReadonlyArray<T>` at function boundaries
//   make accidental mutation a COMPILE error.
// - Updates return NEW values (spread, copy-then-sort) instead of editing
//   what the caller gave us.
// - `as const` freezes literals into deeply-readonly, precisely-typed values.
//   (On ES2023+ targets, `toSorted`/`toSpliced` replace the copy-then-mutate dance.)

export interface Invoice {
  readonly id: string;
  readonly customer: string;
  readonly total: number;
}

// ✅ `readonly number[]` boundary: `scores.sort(...)` would not even compile.
export function topThreeScores(scores: readonly number[]): number[] {
  return [...scores].sort((a, b) => b - a).slice(0, 3); // sort a COPY
}

// ✅ Pure update: spread into a fresh object, caller's invoice untouched.
export function applyDiscount(invoice: Readonly<Invoice>, percent: number): Invoice {
  return { ...invoice, total: invoice.total * (1 - percent / 100) };
}

// ✅ Pure dequeue: return the item AND the remaining queue as new values.
export function shiftNextJob(
  queue: readonly string[],
): { job: string | undefined; rest: string[] } {
  const [job, ...rest] = queue;
  return { job, rest };
}

// ✅ `as const`: deeply readonly + literal types ('paid', not string).
export const INVOICE_STATUSES = ['draft', 'sent', 'paid', 'void'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]; // union of literals

// --- Runnable usage: same scenario as the smell, no aliasing bug ----------
const weeklyScores = [72, 95, 88, 61, 99];
console.log('Scores before report :', [...weeklyScores]);
console.log('Top three            :', topThreeScores(weeklyScores));
console.log('Scores after report  :', weeklyScores); // ✅ still [72, 95, 88, 61, 99]

const invoice: Invoice = { id: 'INV-1', customer: 'Acme', total: 200 };
const discounted = applyDiscount(invoice, 10);
console.log('Discounted total:', discounted.total); // 180
console.log('Original total  :', invoice.total); // ✅ still 200 — new object

const { job, rest } = shiftNextJob(['resize-images', 'send-emails']);
console.log('Next job:', job, '| remaining:', rest);
console.log('Statuses:', INVOICE_STATUSES.join(' → '));
// INVOICE_STATUSES.push('archived'); // ❌ compile error: readonly tuple
// invoice.total = 0;                 // ❌ compile error: readonly property
