// ✅ Best Practice: small functions that do one thing, an options object
// instead of a parameter list, no boolean flags, and a clean separation
// between queries (return data) and commands (perform effects).

interface Order {
  id: number;
  customerEmail: string;
  items: Array<{ name: string; price: number; quantity: number }>;
}

interface PricingOptions {
  discountRate?: number; // 0.1 means 10% off
  priorityShipping?: boolean;
  currency?: string;
}

const PRIORITY_SHIPPING_FEE = 15;

// --- Queries: compute and return, no side effects ---

function assertHasItems(order: Order): void {
  if (order.items.length === 0) {
    throw new Error(`Order ${order.id} has no items`);
  }
}

function calculateSubtotal(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function applyDiscount(amount: number, discountRate: number): number {
  return amount - amount * discountRate;
}

function calculateTotal(order: Order, options: PricingOptions = {}): number {
  assertHasItems(order);
  let total = calculateSubtotal(order);
  if (options.discountRate !== undefined) {
    total = applyDiscount(total, options.discountRate);
  }
  if (options.priorityShipping) {
    total += PRIORITY_SHIPPING_FEE;
  }
  return total;
}

// --- Command: performs the side effect, returns nothing ---

function sendInvoiceEmail(order: Order, total: number, currency: string): void {
  console.log(`[email] -> ${order.customerEmail}: you owe ${total} ${currency}`);
}

// Example usage — every call site now reads like a sentence
const order: Order = {
  id: 42,
  customerEmail: 'grace@example.com',
  items: [
    { name: 'Keyboard', price: 80, quantity: 1 },
    { name: 'Mouse', price: 30, quantity: 2 },
  ],
};

const total = calculateTotal(order, { discountRate: 0.1, priorityShipping: true });
console.log('Total:', total);
sendInvoiceEmail(order, total, 'EUR'); // emailing is an explicit, separate decision

export {};
