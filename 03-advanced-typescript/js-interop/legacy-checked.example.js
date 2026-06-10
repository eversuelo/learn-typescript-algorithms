// @ts-check
// ✅ The SAME legacy module, still a .js file — but with `// @ts-check`
// on line 1 and JSDoc type annotations. Zero code rewritten to TypeScript,
// yet the compiler now sees the file... and every bug from
// legacy-untyped.example.js surfaced as a red squiggle:
//
//   BUG 1 → "The right-hand side of an arithmetic operation must be of type
//            'number'..." (qty was string | number)
//   BUG 2 → "'shipingMethod' does not exist on type 'Cart'. Did you mean
//            'shippingMethod'?" (and 'expres' not assignable to the union)
//   BUG 3 → "'discount' does not exist on type 'Cart'" (renamed long ago)
//   BUG 4 → "Type 'string' is not assignable to type 'number'" (the 'FREE' return)
//   BUG 5 → "'line2' is possibly 'undefined'"
//
// Below is the code with those findings fixed. This is step 1 of an
// incremental JS→TS migration: pay the debt file by file WITHOUT renaming
// anything to .ts yet.

/**
 * @typedef {object} CartItem
 * @property {number} weight     kg per unit
 * @property {number | string} qty  comes from a form — may be a string!
 */

/**
 * @typedef {object} Cart
 * @property {CartItem[]} items
 * @property {'standard' | 'express'} shippingMethod
 * @property {number} [discountRate]
 */

/**
 * @param {Cart} cart
 * @param {{ zone: 'domestic' | 'international' }} destination
 * @returns {number}  always a number — 0 means free (no more 'FREE' string)
 */
export function calculateShipping(cart, destination) {
  let total = 0;
  for (const item of cart.items) {
    total += item.weight * Number(item.qty); // FIX 1: explicit conversion
  }

  // FIX 2: both typos caught by the union type + property check
  if (destination.zone === 'international' || cart.shippingMethod === 'express') {
    total = total * 2;
  }

  // FIX 3: the dead `cart.discount` branch became a compile error,
  // forcing the rename to the field that actually exists.
  if (cart.discountRate) {
    total = total * (1 - cart.discountRate);
  }

  return total; // FIX 4: consistent return type
}

/**
 * @param {{ address: { line1: string, line2?: string } }} order
 * @returns {string}
 */
export function formatLabel(order) {
  // FIX 5: optional property handled explicitly
  const line2 = order.address.line2 ? `, ${order.address.line2.trim()}` : '';
  return order.address.line1 + line2;
}

// --- Usage -----------------------------------------------------------------

/** @type {Cart} */
const cart = {
  items: [{ weight: 2, qty: '2' }],
  shippingMethod: 'express',
  discountRate: 0.1,
};

console.log('shipping:', calculateShipping(cart, { zone: 'domestic' }));
console.log('label:', formatLabel({ address: { line1: '12 Analytical St' } }));
