// The boy scout's safety net: ONE suite, run against BOTH versions.
// This is what makes the four micro-refactorings in after-checkout.ts safe —
// after every tiny step, this suite must be green for both implementations.
// If "before" and "after" ever disagree, the refactoring changed behavior
// and must be reverted (or split into smaller steps).

import { describe, it, expect } from 'vitest';
import { chk, type Customer, type LineItem } from './before-checkout.ts';
import { checkout } from './after-checkout.ts';

type Checkout = (customer: Customer, items: LineItem[], couponCode?: string) => number;

const versions: [name: string, run: Checkout][] = [
  ['before (chk)', chk],
  ['after (checkout)', checkout],
];

describe.each(versions)('%s', (_name, run) => {
  const guest: Customer = { name: 'Alan', isMember: false };
  const member: Customer = { name: 'Grace', isMember: true };

  it('throws "no items" for an empty cart', () => {
    expect(() => run(guest, [])).toThrowError('no items');
  });

  it('sums price × qty for a plain cart', () => {
    expect(run(guest, [{ price: 19.99, qty: 2 }])).toBe(39.98);
  });

  it('applies WELCOME5 only when subtotal reaches 50', () => {
    expect(run(guest, [{ price: 50, qty: 1 }], 'WELCOME5')).toBe(45); // at threshold
    expect(run(guest, [{ price: 49.99, qty: 1 }], 'WELCOME5')).toBe(49.99); // below: no coupon
  });

  it('ignores unknown coupon codes', () => {
    expect(run(guest, [{ price: 100, qty: 1 }], 'BOGUS')).toBe(100);
  });

  it('gives members 5% off', () => {
    expect(run(member, [{ price: 100, qty: 1 }])).toBe(95);
  });

  it('stacks coupon first, then member discount', () => {
    // 100 → coupon −5 → 95 → member ×0.95 → 90.25
    expect(run(member, [{ price: 100, qty: 1 }], 'WELCOME5')).toBe(90.25);
  });

  it('rounds to cents', () => {
    // 33.33 × 0.95 = 31.6635 → 31.66
    expect(run(member, [{ price: 33.33, qty: 1 }])).toBe(31.66);
  });
});

describe('before vs after — behavior is identical', () => {
  it('agrees across a grid of carts, customers, and coupons', () => {
    const carts: LineItem[][] = [
      [{ price: 10, qty: 1 }],
      [{ price: 25, qty: 2 }],
      [{ price: 19.99, qty: 3 }, { price: 0.01, qty: 1 }],
      [{ price: 49.99, qty: 1 }],
      [{ price: 50, qty: 1 }],
    ];
    const customers: Customer[] = [
      { name: 'Alan', isMember: false },
      { name: 'Grace', isMember: true },
    ];
    const coupons = [undefined, 'WELCOME5', 'BOGUS'];

    for (const items of carts)
      for (const customer of customers)
        for (const coupon of coupons) {
          expect(checkout(customer, items, coupon)).toBe(chk(customer, items, coupon));
        }
  });
});
