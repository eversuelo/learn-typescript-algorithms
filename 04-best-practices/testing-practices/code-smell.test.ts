// ❌ Code Smell: BAD TESTS. These all PASS — that's the trap. They are
// smelly, not broken: brittle, unreadable, and useless as documentation.
// Compare each with its healthy twin in shopping-cart.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { ShoppingCart, type CouponRepository } from './shopping-cart.ts';

describe('❌ anti-example: testing implementation details', () => {
  // 🚩 This test asserts HOW the cart talks to its dependency (exact method,
  // exact call count, exact argument) instead of WHAT the user observes (the
  // total). Rename the method or add a cache and this test breaks even though
  // behavior is identical. A mock used this way couples the test to internals.
  it('calls findDiscountPercent exactly once with the raw code', () => {
    const mockCoupons: CouponRepository = { findDiscountPercent: vi.fn(() => 10) };
    const cart = new ShoppingCart(mockCoupons);
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 100, quantity: 1 });

    cart.applyCoupon('SAVE10');

    expect(mockCoupons.findDiscountPercent).toHaveBeenCalledTimes(1);
    expect(mockCoupons.findDiscountPercent).toHaveBeenCalledWith('SAVE10');
    // 🚩 ...and never checks cart.total — the thing that actually matters!
  });

  // 🚩 Snapshot-style coupling to internal data layout: insertion order,
  // property order, exact JSON shape. Any harmless refactor breaks it.
  it('serializes items in exactly this JSON shape', () => {
    const cart = new ShoppingCart();
    cart.add({ sku: 'A', name: 'A', unitPrice: 1, quantity: 1 });
    cart.add({ sku: 'B', name: 'B', unitPrice: 2, quantity: 1 });

    expect(JSON.stringify(cart.items)).toBe(
      '[{"sku":"A","name":"A","unitPrice":1,"quantity":1},' +
        '{"sku":"B","name":"B","unitPrice":2,"quantity":1}]',
    );
  });
});

describe('❌ anti-example: one giant test asserting unrelated things', () => {
  // 🚩 "it works" tests add/merge/remove/coupons/validation in ONE test.
  // When it fails you learn nothing from the name, and the first failing
  // assertion hides every check after it. One behavior per test, please.
  it('works', () => {
    const cart = new ShoppingCart();
    expect(cart.total).toBe(0);
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 30, quantity: 1 });
    expect(cart.total).toBe(30);
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 30, quantity: 1 });
    expect(cart.items).toHaveLength(1);
    cart.add({ sku: 'MUG-7', name: 'Mug', unitPrice: 10, quantity: 2 });
    expect(cart.subtotal).toBe(80);
    cart.remove('MUG-7');
    expect(cart.total).toBe(60);
    expect(cart.applyCoupon('NOPE')).toBe(false);
    expect(() => cart.add({ sku: 'X', name: 'X', unitPrice: -1, quantity: 1 })).toThrow();
  });
});

describe('❌ anti-example: no arrange/act/assert clarity', () => {
  // 🚩 Setup, action, and verification are interleaved at random. The reader
  // cannot tell what is GIVEN, what is DONE, and what is EXPECTED — compare
  // with the clean AAA blocks in shopping-cart.test.ts.
  it('discount stuff', () => {
    const cart = new ShoppingCart();
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 50, quantity: 1 });
    expect(cart.subtotal).toBe(50); // asserting mid-setup...
    const cart2 = new ShoppingCart(); // a second subject, why?
    cart.add({ sku: 'MUG-7', name: 'Mug', unitPrice: 50, quantity: 1 });
    expect(cart2.total).toBe(0); // asserting on the OTHER cart
    const ok = cart.applyCoupon('SAVE10');
    cart2.add({ sku: 'MUG-7', name: 'Mug', unitPrice: 10, quantity: 1 }); // more setup after acting
    expect(ok).toBe(true);
    expect(cart.total).toBe(90);
  });
});
