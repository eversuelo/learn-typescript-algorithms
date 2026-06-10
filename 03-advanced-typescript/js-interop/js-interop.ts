// ✅ Best Practice: the TypeScript side of the interop boundary.
// This file consumes the LEGACY module through its hand-written types
// (./legacy-untyped.d.ts) — and wraps its warts in a clean, honest API.
//
// WHY `import type` + a local re-implementation instead of importing the
// real .js? The legacy file is `legacy-untyped.example.js`, which this
// repo deliberately EXCLUDES from the typecheck (and ambient module
// declarations can't use relative names), so we import only the TYPES and
// inline a tiny stand-in with the exact same signature. In a real project
// you would `import { calculateShipping } from './legacy-untyped.js'` and
// a sibling legacy-untyped.d.ts would type it automatically.

import type { Cart, Destination } from 'legacy-untyped';

// Local stand-in for the legacy function — note the signature matches the
// declaration file EXACTLY, including the `number | 'FREE'` wart.
function legacyCalculateShipping(cart: Cart, destination: Destination): number | 'FREE' {
  let total = 0;
  for (const item of cart.items) {
    total += item.weight * Number(item.qty);
  }
  if (destination.zone === 'international' || cart.shippingMethod === 'express') {
    total *= 2;
  }
  if (cart.discountRate) {
    total *= 1 - cart.discountRate;
  }
  return total === 0 ? 'FREE' : total;
}

// --- The adapter: quarantine the legacy wart at ONE boundary ----------------
// The declaration file documented that the legacy code sometimes returns
// the string 'FREE'. Instead of letting every caller deal with
// `number | 'FREE'`, we normalize it ONCE. This is the heart of paying
// technical debt: the mess still exists, but it can no longer spread.
export function getShippingCost(cart: Cart, destination: Destination): number {
  const result = legacyCalculateShipping(cart, destination);
  return result === 'FREE' ? 0 : result; // narrowing handles the wart
}

// New TypeScript code builds on the CLEAN api, never on the legacy one.
export function describeShipping(cart: Cart, destination: Destination): string {
  const cost = getShippingCost(cart, destination); // always a number
  return cost === 0 ? 'Free shipping!' : `Shipping: ${cost.toFixed(2)} EUR`;
}

// --- Usage -----------------------------------------------------------------

// `Cart` comes straight from the declaration file: the form-string qty,
// the optional discountRate, the shipping union — all checked here.
const cart: Cart = {
  items: [
    { weight: 2, qty: '2' }, // string qty: allowed AND documented by the types
    { weight: 0.5, qty: 1 },
  ],
  shippingMethod: 'standard', // 'expres' would be a compile error now
  discountRate: 0.1,
};

const domestic: Destination = { zone: 'domestic' };
const intl: Destination = { zone: 'international' };

console.log(describeShipping(cart, domestic));
console.log(describeShipping(cart, intl));
console.log(
  describeShipping({ items: [], shippingMethod: 'standard' }, domestic), // 'FREE' wart → 0
);
