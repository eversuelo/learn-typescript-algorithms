// ❌ Code Smell: one giant function with six positional parameters,
// boolean flags that fork its behavior, several responsibilities at once,
// and a mix of command (sends email, mutates) and query (returns a total).

interface Order {
  id: number;
  customerEmail: string;
  items: Array<{ name: string; price: number; quantity: number }>;
}

function processOrder(
  order: Order,
  applyDiscount: boolean, // flag argument: the function does two things
  discountRate: number, //   …and this one only matters if the flag is true
  sendEmail: boolean, //     another flag, another hidden branch
  currency: string,
  isPriority: boolean,
): number {
  // 1. Validates
  if (order.items.length === 0) {
    throw new Error(`Order ${order.id} has no items`);
  }

  // 2. Calculates
  let total = 0;
  for (const item of order.items) {
    total += item.price * item.quantity;
  }

  // 3. Branches on flags
  if (applyDiscount) {
    total = total - total * discountRate;
  }
  if (isPriority) {
    total += 15; // priority shipping fee buried in the middle
  }

  // 4. Side effect hidden inside a "calculate" call (command + query mixed)
  if (sendEmail) {
    console.log(`[email] -> ${order.customerEmail}: you owe ${total} ${currency}`);
  }

  return total;
}

// Example usage — quick: what does `true, 0.1, false, 'EUR', true` mean?
const order: Order = {
  id: 42,
  customerEmail: 'grace@example.com',
  items: [
    { name: 'Keyboard', price: 80, quantity: 1 },
    { name: 'Mouse', price: 30, quantity: 2 },
  ],
};

console.log('Total:', processOrder(order, true, 0.1, false, 'EUR', true));

export {};
