// ✅ Best Practice: well-constrained generics that capture a real
// relationship between inputs and outputs — and plain types when a
// generic would add nothing.

// ONE implementation replaces the three copy-pasted functions.
// `T` links the input array to the output type — that's the whole job
// of a generic: connecting two parts of a signature.
function first<T>(items: readonly T[]): T | undefined {
  return items.length > 0 ? items[0] : undefined;
}

// A CONSTRAINT (`K extends keyof T`) ties the key to the object, so a
// typo in the key is a compile error, and the return type is exact: T[K].
function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// MULTIPLE type parameters, each one earning its place: T and U both
// appear twice (input AND output), so the compiler tracks the merge.
function merge<T extends object, U extends object>(a: T, b: U): T & U {
  return { ...a, ...b };
}

// DEFAULT type parameter: callers who don't care get a sensible fallback
// (`unknown`, never `any`) instead of being forced to write one.
interface ApiResponse<T = unknown> {
  status: number;
  data: T;
}

// INFERENCE PITFALL — too wide: with a plain `T`, literals widen.
function wrap<T>(value: T): { value: T } {
  return { value };
}
// INFERENCE FIX — `const` type parameter (TS 5.0) keeps the literal type.
function wrapConst<const T>(value: T): { value: T } {
  return { value };
}

// WHEN NOT TO USE A GENERIC: the type parameter would appear only once.
// Compare with `printLabel<T extends string>` in code-smell.ts — this
// says exactly the same thing, with zero noise.
function printLabel(label: string): void {
  console.log(`Label: ${label}`);
}

// --- Usage -----------------------------------------------------------------

interface Invoice {
  id: string;
  total: number;
}

const invoices: Invoice[] = [
  { id: 'INV-001', total: 120 },
  { id: 'INV-002', total: 80 },
];

const firstName = first(['Ada', 'Grace']); // string | undefined
const firstTotal = first([120, 80, 99.5]); // number | undefined
const firstInvoice = first(invoices); // Invoice | undefined
console.log(firstName, firstTotal, firstInvoice);

const total = pluck(invoices[0]!, 'total'); // number — exact!
console.log('total:', total);
// pluck(invoices[0]!, 'totel'); // ❌ compile error: typo caught

const audited = merge(invoices[0]!, { auditedBy: 'Grace' });
console.log(audited.id, audited.auditedBy); // both keys known to the compiler

const ok: ApiResponse<Invoice> = { status: 200, data: invoices[0]! };
const unknownPayload: ApiResponse = { status: 204, data: null }; // default kicks in
console.log(ok.status, unknownPayload.status);

const wide = wrap('pending'); // { value: string }       — widened
const narrow = wrapConst('pending'); // { value: "pending" } — literal preserved
console.log(wide.value, narrow.value);

printLabel('shipping');

export {};
