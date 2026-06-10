// ✅ AFTER: the same cart module, migrated to TypeScript.
// The act of writing `price: number` is what SURFACED the legacy bug:
// the form was passing a string, and the compiler refused to accept it.

interface CartItem {
  name: string;
  price: number;
}

/**
 * The boundary fix. Form inputs are strings — so we parse them ONCE,
 * at the edge, and everything past this line deals in real numbers.
 */
function parsePrice(raw: string): number {
  const parsed = Number.parseFloat(raw);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw new Error(`Invalid price received from form: "${raw}"`);
  }
  return parsed;
}

function addItem(cart: CartItem[], name: string, price: number): CartItem[] {
  cart.push({ name, price });
  return cart;
}

function cartTotal(cart: CartItem[]): number {
  let total = 0;
  for (const item of cart) {
    total = total + item.price; // 🔧 THE FIXED LINE — `item.price` is now
    //                             guaranteed `number`, so `+` is addition.
    //                             In before-cart.example.js this same line
    //                             silently concatenated "49.99" as a string.
  }
  return total;
}

function formatTotal(total: number): string {
  return `Total: $${total.toFixed(2)}`;
}

// --- usage ---------------------------------------------------------------

const cart: CartItem[] = [];

// Still a string at the boundary — that reality never changes...
const priceFromForm = "49.99";

// ...but now the compiler forces us through parsePrice(). Try passing
// `priceFromForm` directly to addItem(): tsc rejects it with
// "Argument of type 'string' is not assignable to parameter of type 'number'".
addItem(cart, "Keyboard", parsePrice(priceFromForm));
addItem(cart, "Mouse", 19.99);

console.log(formatTotal(cartTotal(cart))); // Total: $69.98 ✅

export {};
