// ✅ After: the same checkout, four micro-refactorings later.
// Each step was ONE commit, with boy-scout.test.ts green before and after.
// No step changed behavior — the suite proves it by running against both files.

import type { Customer, LineItem } from './before-checkout.ts';

const WELCOME_COUPON_CODE = 'WELCOME5';
const WELCOME_COUPON_VALUE = 5;
const WELCOME_COUPON_MIN_SUBTOTAL = 50;
const MEMBER_DISCOUNT_RATE = 0.05;

// step 2: extract function — the subtotal loop becomes a named, testable unit
function calculateSubtotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// step 2: extract function — coupon rules in one place, magic numbers named
function applyCoupon(subtotal: number, couponCode: string | undefined): number {
  if (couponCode !== WELCOME_COUPON_CODE) return subtotal;
  if (subtotal < WELCOME_COUPON_MIN_SUBTOTAL) return subtotal;
  return subtotal - WELCOME_COUPON_VALUE;
}

// step 2: extract function — membership pricing isolated
function applyMemberDiscount(total: number, customer: Customer): number {
  return customer.isMember ? total - total * MEMBER_DISCOUNT_RATE : total;
}

// step 3: rename for clarity — chk → checkout, c → customer, its → items,
//         cd → couponCode, t → (gone: each value now has a meaningful name)
export function checkout(customer: Customer, items: LineItem[], couponCode?: string): number {
  // step 1: guard clauses — the happy path is no longer indented three deep
  if (!items || items.length === 0) {
    throw new Error('no items');
  }

  const subtotal = calculateSubtotal(items);
  const afterCoupon = applyCoupon(subtotal, couponCode);
  const total = applyMemberDiscount(afterCoupon, customer);
  return Math.round(total * 100) / 100;

  // step 4: remove dead code — the 2019 gift-wrap block is GONE.
  // Version control remembers it; the codebase doesn't have to.
}

// Example usage — identical results to before-checkout.ts
console.log(checkout({ name: 'Grace', isMember: true }, [{ price: 60, qty: 1 }, { price: 40, qty: 1 }], 'WELCOME5'));
console.log(checkout({ name: 'Alan', isMember: false }, [{ price: 19.99, qty: 2 }]));
