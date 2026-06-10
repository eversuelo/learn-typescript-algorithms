// ✅ THIS FILE IS THE MAIN ARTIFACT: a TDD walkthrough.
// Each describe block narrates one Red → Green → Refactor cycle that drove
// shopping-cart.ts into existence. Every test uses AAA: Arrange, Act, Assert.
import { describe, expect, it } from 'vitest';
import {
  InMemoryCouponRepository,
  ShoppingCart,
  type CouponRepository,
} from './shopping-cart.ts';

describe('TDD cycle 1 — an empty cart', () => {
  // 🔴 RED: this was the FIRST test written. ShoppingCart did not exist yet,
  //    so it failed to even compile ("Cannot find name 'ShoppingCart'").
  // 🟢 GREEN: the simplest code that passes — a class with `total` returning 0.
  // 🔵 REFACTOR: nothing to clean up yet. Small steps are the point.
  it('has a total of 0', () => {
    // Arrange
    const cart = new ShoppingCart();
    // Act
    const total = cart.total;
    // Assert
    expect(total).toBe(0);
  });
});

describe('TDD cycle 2 — adding items', () => {
  // 🔴 RED: total stayed 0 after add() → failing assertion (50 expected, got 0).
  // 🟢 GREEN: store items in an array, sum price × quantity.
  // 🔵 REFACTOR: array → Map keyed by SKU once the duplicate-SKU test (below)
  //    forced merging. The earlier tests guarded the refactor.
  it('sums unitPrice × quantity across items', () => {
    // Arrange
    const cart = new ShoppingCart();
    // Act
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 30, quantity: 1 });
    cart.add({ sku: 'MUG-7', name: 'Compiler Mug', unitPrice: 10, quantity: 2 });
    // Assert
    expect(cart.total).toBe(50);
  });

  it('merges quantities when the same SKU is added twice', () => {
    // Arrange
    const cart = new ShoppingCart();
    // Act
    cart.add({ sku: 'MUG-7', name: 'Compiler Mug', unitPrice: 10, quantity: 1 });
    cart.add({ sku: 'MUG-7', name: 'Compiler Mug', unitPrice: 10, quantity: 2 });
    // Assert — one line, quantity 3 (observable behavior, not internals)
    expect(cart.items).toHaveLength(1);
    expect(cart.total).toBe(30);
  });

  it('rejects non-positive quantities', () => {
    // Arrange
    const cart = new ShoppingCart();
    // Act + Assert (for throws, the act lives inside expect)
    expect(() =>
      cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 30, quantity: 0 }),
    ).toThrow('Quantity must be positive');
  });
});

describe('TDD cycle 3 — removing items', () => {
  // 🔴 RED: cart.remove was not a function.
  // 🟢 GREEN: Map.delete — the cycle-2 refactor to a Map paid off immediately.
  it('removing a SKU takes it out of the total', () => {
    // Arrange
    const cart = new ShoppingCart();
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 30, quantity: 1 });
    cart.add({ sku: 'MUG-7', name: 'Compiler Mug', unitPrice: 10, quantity: 2 });
    // Act
    cart.remove('MUG-7');
    // Assert
    expect(cart.total).toBe(30);
  });
});

describe('TDD cycle 4 — coupons (and test doubles)', () => {
  // 🔴 RED: applyCoupon did not exist. Designing the test FIRST surfaced a
  //    design question: where do coupons come from? Answer: a CouponRepository
  //    PORT injected into the cart — TDD driving architecture.
  // 🟢 GREEN: look up the code, store the percent, apply it in `total`.
  // 🔵 REFACTOR: extracted InMemoryCouponRepository as the default.
  //
  // Test double used here: a FAKE — a real, working in-memory implementation.
  // Fakes usually beat mocks: we assert on OBSERVABLE OUTCOMES (the total),
  // not on which methods were called with which arguments.
  it('applies a percentage discount from a known coupon code', () => {
    // Arrange — the FAKE is configured with exactly what this test needs
    const fakeCoupons = new InMemoryCouponRepository({ WELCOME20: 20 });
    const cart = new ShoppingCart(fakeCoupons);
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 100, quantity: 1 });
    // Act
    const accepted = cart.applyCoupon('WELCOME20');
    // Assert
    expect(accepted).toBe(true);
    expect(cart.total).toBe(80);
  });

  it('rejects unknown coupon codes and leaves the total unchanged', () => {
    // Arrange — a STUB: canned answer, no behavior. Fine for "not found" paths.
    const stubCoupons: CouponRepository = { findDiscountPercent: () => undefined };
    const cart = new ShoppingCart(stubCoupons);
    cart.add({ sku: 'TS-101', name: 'TS Handbook', unitPrice: 100, quantity: 1 });
    // Act
    const accepted = cart.applyCoupon('TOTALLY-REAL-CODE');
    // Assert
    expect(accepted).toBe(false);
    expect(cart.total).toBe(100);
  });
});
