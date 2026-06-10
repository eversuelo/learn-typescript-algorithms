// ✅ The refactored invoice — written ONLY after characterization.test.ts
// pinned the legacy behavior. Every quirk is preserved ON PURPOSE and now
// has a name and a comment. Behavior change comes later, deliberately,
// one pinned test updated at a time.

import type { InvoiceLine, InvoiceOptions } from './legacy-invoice.ts';

const BULK_QTY_THRESHOLD = 10;
const BULK_DISCOUNT_MULTIPLIER = 0.97; // 3% off — same literal as legacy (float-exact)
// Pinned quirk: zero-quantity lines are billed a 50¢ handling fee.
// Downstream billing reconciles against this — do not remove silently.
const EMPTY_LINE_HANDLING_FEE = 0.5;
const WHOLESALE_MULTIPLIER = 0.9; // 10% off — same literal as legacy (float-exact)
// Pinned quirk: discount applies STRICTLY above $500 — exactly $500.00 pays full price.
const WHOLESALE_THRESHOLD = 500;
const TAX_RATE_BY_STATE: Record<string, number> = { CA: 0.0725, NY: 0.04 };
const SAVE10_COUPON_VALUE = 10;

function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

// Pinned quirk: wholesale discount uses floor, not round — it always rounds
// AGAINST the customer by up to a cent. Kept until accounting confirms.
function floorToCents(value: number): number {
  return Math.floor(value * 100) / 100;
}

function lineTotal(line: InvoiceLine): number {
  if (line.quantity <= 0) return EMPTY_LINE_HANDLING_FEE;
  const raw = line.quantity * line.unitPrice;
  const discounted = line.quantity >= BULK_QTY_THRESHOLD ? raw * BULK_DISCOUNT_MULTIPLIER : raw;
  return roundToCents(discounted);
}

function applyWholesaleDiscount(total: number, customerType: InvoiceOptions['customerType']): number {
  if (customerType !== 'wholesale' || total <= WHOLESALE_THRESHOLD) return total;
  return floorToCents(total * WHOLESALE_MULTIPLIER);
}

function applyStateTax(total: number, state: string): number {
  const rate = TAX_RATE_BY_STATE[state] ?? 0;
  return total + total * rate;
}

// Pinned quirk: flat $10 off with no floor — small invoices go NEGATIVE.
// Accounting's import job treats negatives as credit memos.
function applyCoupon(total: number, coupon: string | undefined): number {
  return coupon === 'SAVE10' ? total - SAVE10_COUPON_VALUE : total;
}

export function calculateInvoiceRefactored(lines: InvoiceLine[], opts: InvoiceOptions): number {
  const subtotal = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  const afterDiscount = applyWholesaleDiscount(subtotal, opts.customerType);
  const afterTax = applyStateTax(afterDiscount, opts.state);
  return roundToCents(applyCoupon(afterTax, opts.coupon));
}

// Example usage — same inputs as legacy-invoice.ts, same outputs.
console.log(calculateInvoiceRefactored([{ sku: 'KB-01', quantity: 2, unitPrice: 19.99 }], { customerType: 'retail', state: 'TX' }));
console.log(calculateInvoiceRefactored([{ sku: 'KB-01', quantity: 1, unitPrice: 5 }], { customerType: 'retail', state: 'TX', coupon: 'SAVE10' }));
