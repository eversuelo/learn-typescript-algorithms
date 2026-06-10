// Characterization tests (Feathers): pin what the code DOES, not what it
// "should" do. Every expected value below was produced by RUNNING the legacy
// code and writing down its answer — the golden-master technique.
//
// The same suite runs against BOTH implementations via describe.each:
// the refactored version is only "done" when it matches the legacy
// pin-for-pin, quirks included.

import { describe, it, expect } from 'vitest';
import { calculateInvoice, type InvoiceLine, type InvoiceOptions } from './legacy-invoice.ts';
import { calculateInvoiceRefactored } from './refactored-invoice.ts';

type Calculate = (lines: InvoiceLine[], opts: InvoiceOptions) => number;

const implementations: [name: string, calculate: Calculate][] = [
  ['legacy calculateInvoice', calculateInvoice],
  ['refactored calculateInvoiceRefactored', calculateInvoiceRefactored],
];

describe.each(implementations)('%s', (_name, calculate) => {
  // ── Expected behavior — the easy pins ─────────────────────────────────────
  it('charges quantity × unit price for a plain retail order', () => {
    const total = calculate([{ sku: 'KB-01', quantity: 2, unitPrice: 19.99 }], { customerType: 'retail', state: 'TX' });
    expect(total).toBe(39.98);
  });

  it('gives 3% bulk discount at quantity 10', () => {
    const total = calculate([{ sku: 'KB-01', quantity: 10, unitPrice: 10 }], { customerType: 'retail', state: 'TX' });
    expect(total).toBe(97);
  });

  it('adds 7.25% tax for CA and 4% for NY', () => {
    const line = [{ sku: 'KB-01', quantity: 1, unitPrice: 100 }];
    expect(calculate(line, { customerType: 'retail', state: 'CA' })).toBe(107.25);
    expect(calculate(line, { customerType: 'retail', state: 'NY' })).toBe(104);
  });

  // ── Surprising behavior — we pin it ANYWAY ────────────────────────────────
  it('charges a 50¢ handling fee for zero-quantity lines (bug? feature? PINNED)', () => {
    // We don't know if this is a bug. Downstream billing reconciles against
    // it, so we pin it. Changing it is a DELIBERATE decision for later.
    const total = calculate([{ sku: 'KB-01', quantity: 0, unitPrice: 99.99 }], { customerType: 'retail', state: 'TX' });
    expect(total).toBe(0.5);
  });

  it('gives wholesale NO discount at exactly $500.00 (strictly greater — PINNED)', () => {
    // "> 500", not ">= 500". Sales might be quoting "discount over $500" —
    // is exactly $500 in or out? Nobody knows. Pin first, ask later.
    const total = calculate([{ sku: 'PALLET', quantity: 1, unitPrice: 500 }], { customerType: 'wholesale', state: 'TX' });
    expect(total).toBe(500);
  });

  it('FLOORS the wholesale discount — 555.55 × 0.9 yields 499.99, not 500.00 (PINNED)', () => {
    // Naive math says 555.55 × 0.9 = 499.995 → rounds to 500.00.
    // Legacy floors to cents and answers 499.99 — a cent against the customer.
    // We don't know if invoices in the wild depend on this. We pin it anyway.
    const total = calculate([{ sku: 'PALLET', quantity: 1, unitPrice: 555.55 }], { customerType: 'wholesale', state: 'TX' });
    expect(total).toBe(499.99);
  });

  it('lets SAVE10 push a small invoice NEGATIVE (credit memo? PINNED)', () => {
    // $5 order minus a flat $10 coupon = -$5. Looks like a bug — but
    // accounting's import job treats negative invoices as credit memos.
    // Fixing this "obvious bug" would silently break them.
    const total = calculate(
      [{ sku: 'KB-01', quantity: 1, unitPrice: 5 }],
      { customerType: 'retail', state: 'TX', coupon: 'SAVE10' },
    );
    expect(total).toBe(-5);
  });

  it('stacks bulk + wholesale + CA tax + coupon in legacy order (golden master)', () => {
    // One big "golden master" pin exercising every rule at once:
    // 10 × 60 = 600 → ×0.97 = 582 → wholesale floor(×0.9) = 523.80
    // → CA tax ×1.0725 = 561.7755 → −10 coupon → rounds to 551.78
    const total = calculate(
      [{ sku: 'PALLET', quantity: 10, unitPrice: 60 }],
      { customerType: 'wholesale', state: 'CA', coupon: 'SAVE10' },
    );
    expect(total).toBe(551.78);
  });
});

// The strongest guarantee: across a grid of generated inputs, legacy and
// refactored must agree EXACTLY — not just on hand-picked cases.
describe('legacy vs refactored — exhaustive agreement', () => {
  it('produces identical totals across a grid of inputs', () => {
    const quantities = [0, 1, 3, 9, 10, 25];
    const prices = [0.99, 5, 19.99, 55.55, 100, 555.55];
    const customerTypes = ['retail', 'wholesale'] as const;
    const states = ['TX', 'CA', 'NY'];
    const coupons = [undefined, 'SAVE10'];

    for (const quantity of quantities)
      for (const unitPrice of prices)
        for (const customerType of customerTypes)
          for (const state of states)
            for (const coupon of coupons) {
              const lines = [{ sku: 'GRID', quantity, unitPrice }];
              const opts: InvoiceOptions = { customerType, state, coupon };
              expect(calculateInvoiceRefactored(lines, opts)).toBe(calculateInvoice(lines, opts));
            }
  });
});
