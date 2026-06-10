// ❌ Code Smell #1: copy-pasted, near-identical functions for each type.
// The logic is IDENTICAL — only the type changes. Three copies means three
// places to fix the same bug.

function firstString(items: string[]): string | undefined {
  return items.length > 0 ? items[0] : undefined;
}

function firstNumber(items: number[]): number | undefined {
  return items.length > 0 ? items[0] : undefined;
}

interface Invoice {
  id: string;
  total: number;
}

function firstInvoice(items: Invoice[]): Invoice | undefined {
  return items.length > 0 ? items[0] : undefined;
}

// ❌ Code Smell #2: the "escape hatch" version. Someone got tired of the
// copies and reached for `any` — now ALL type safety is gone. The caller
// gets `any` back and the compiler stops checking anything downstream.

function firstAny(items: any[]): any {
  return items.length > 0 ? items[0] : undefined;
}

// ❌ Code Smell #3: the over-genericized function. `T` appears only ONCE
// in the signature, so it relates nothing to nothing — it is pure noise.
// `function printLabel(label: string)` says exactly the same thing.

function printLabel<T extends string>(label: T): void {
  console.log(`Label: ${label}`);
}

// ❌ Code Smell #4: an unconstrained generic that pretends to be safe.
// Nothing stops the caller from asking for a property that doesn't exist,
// so the implementation needs a type assertion to compile.

function pluckLoose<T>(obj: T, key: string): unknown {
  return (obj as Record<string, unknown>)[key];
}

// --- Usage -----------------------------------------------------------------

const names = ['Ada', 'Grace', 'Barbara'];
const totals = [120, 80, 99.5];
const invoices: Invoice[] = [{ id: 'INV-001', total: 120 }];

console.log(firstString(names)); // 'Ada'
console.log(firstNumber(totals)); // 120
console.log(firstInvoice(invoices)); // { id: 'INV-001', total: 120 }

// `any` leaks: TypeScript happily lets us call a method that will crash.
const risky = firstAny([42]); // risky: any
console.log(typeof risky); // 'number' — but the compiler has no idea

printLabel('shipping'); // the generic added nothing

// Typo in the key? The compiler can't help — we erased the relationship.
console.log(pluckLoose(invoices[0], 'totel')); // undefined at runtime, no error

export {};
