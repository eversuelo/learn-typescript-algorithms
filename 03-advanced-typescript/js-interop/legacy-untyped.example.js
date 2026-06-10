// ❌ Legacy untyped JavaScript — exactly as found in the old codebase.
// (`*.example.js` files are deliberately EXCLUDED from this repo's
// typecheck — see tsconfig.json — so the bugs below don't break the build.
// That exclusion simulates "the part of the codebase TS isn't watching".)
//
// This module "works"... mostly. It hides at least four real bugs that
// no test has hit yet. Compare with legacy-checked.example.js, where
// // @ts-check finds every one of them WITHOUT converting the file to TS.

export function calculateShipping(cart, destination) {
  let total = 0;
  for (const item of cart.items) {
    // BUG 1: item.qty is sometimes the string "2" (it comes from a form).
    // String * number coerces here, but the `+` below concatenates.
    total += item.weight * item.qty;
  }

  // BUG 2: 'expres' is a typo — express shipping is silently never applied.
  if (destination.zone === 'international' || cart.shipingMethod === 'expres') {
    total = total * 2;
  }

  // BUG 3: `discount` was renamed to `discountRate` two years ago.
  // cart.discount is always undefined now; this branch is dead code.
  if (cart.discount) {
    total = total - cart.discount;
  }

  // BUG 4: when total is 0 the caller expects a number, but this
  // returns the string 'FREE' — and downstream does arithmetic on it.
  if (total === 0) {
    return 'FREE';
  }
  return total;
}

export function formatLabel(order) {
  // BUG 5: order.address.line2 may not exist — runtime TypeError waiting
  // for the first customer without a second address line.
  return order.address.line1 + ', ' + order.address.line2.trim();
}

// --- Usage -----------------------------------------------------------------

const cart = {
  items: [{ weight: 2, qty: '2' }], // qty arrives as a string from the form
  shippingMethod: 'express', // note: the function checks `shipingMethod`
  discountRate: 0.1, // the function still reads `discount`
};

console.log('shipping:', calculateShipping(cart, { zone: 'domestic' }));
