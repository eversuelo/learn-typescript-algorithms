// ❌ Code Smell: functions that MUTATE their inputs.
// The caller hands you data and silently gets it back changed — an
// "aliasing bug": two parts of the program share one object/array and
// one of them edits it behind the other's back.

export interface Invoice {
  id: string;
  customer: string;
  total: number;
}

// 🚩 Smell 1: Array.prototype.sort mutates IN PLACE.
// This "read-only report" reorders the caller's array as a side effect.
export function topThreeScoresSmell(scores: number[]): number[] {
  return scores.sort((a, b) => b - a).slice(0, 3); // sort() mutates `scores`!
}

// 🚩 Smell 2: editing a parameter object the caller still holds.
export function applyDiscountSmell(invoice: Invoice, percent: number): Invoice {
  invoice.total = invoice.total * (1 - percent / 100); // caller's object changed!
  return invoice;
}

// 🚩 Smell 3: splice "removes the processed item" — and corrupts the source list.
export function shiftNextJobSmell(queue: string[]): string | undefined {
  return queue.splice(0, 1)[0]; // shrinks the caller's queue
}

// --- Runnable usage: watch the aliasing bug happen ------------------------
const weeklyScores = [72, 95, 88, 61, 99];
console.log('Scores before report :', [...weeklyScores]); // [72, 95, 88, 61, 99]
console.log('Top three            :', topThreeScoresSmell(weeklyScores));
console.log('Scores after report  :', weeklyScores); // 😱 reordered: [99, 95, 88, 72, 61]
// Any code that relied on the original (chronological) order is now broken.

const invoice: Invoice = { id: 'INV-1', customer: 'Acme', total: 200 };
const discounted = applyDiscountSmell(invoice, 10);
console.log('Discounted total:', discounted.total); // 180
console.log('"Original" total:', invoice.total); // 😱 also 180 — same object!
