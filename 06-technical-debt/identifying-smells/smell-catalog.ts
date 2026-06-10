// ❌ Smell Catalog — four classic smells in one file.
// Each section names the smell and the refactoring that cures it.
// Everything compiles and runs: technical debt is DESIGN debt, not syntax errors.

// ─────────────────────────────────────────────────────────────────────────────
// SMELL 1: Long Method
// Cure: Extract Function (see ../boy-scout-rule/ for the step-by-step version)
// One function validates, prices, discounts, and formats — four jobs, one blob.
// ─────────────────────────────────────────────────────────────────────────────
export function placeOrderSmell(items: { name: string; price: number; qty: number }[], memberYears: number): string {
  if (items.length === 0) throw new Error('empty order');
  for (const item of items) {
    if (item.price < 0) throw new Error(`bad price for ${item.name}`);
    if (item.qty < 1) throw new Error(`bad qty for ${item.name}`);
  }
  let total = 0;
  for (const item of items) {
    total += item.price * item.qty;
  }
  let discount = 0;
  if (memberYears >= 5) discount = 0.1;
  else if (memberYears >= 1) discount = 0.05;
  total = total - total * discount;
  return `ORDER: ${items.length} line(s), total $${total.toFixed(2)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// SMELL 2: Feature Envy
// Cure: Move Method — the logic belongs on the class whose data it envies.
// `ShippingLabelSmell` spends all its time reaching into `Customer`'s fields.
// ─────────────────────────────────────────────────────────────────────────────
export class CustomerData {
  constructor(
    public firstName: string,
    public lastName: string,
    public street: string,
    public city: string,
    public zip: string,
  ) {}
}

export class ShippingLabelSmell {
  // Every line reads someone else's data — this method "envies" CustomerData.
  print(customer: CustomerData): string {
    const fullName = `${customer.firstName} ${customer.lastName}`.toUpperCase();
    const addressLine = `${customer.street}, ${customer.city} ${customer.zip}`;
    return `${fullName}\n${addressLine}`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SMELL 3: Primitive Obsession
// Cure: Replace Primitive with Value Object (Money, Email, ...).
// Raw numbers and strings carry no rules — cents vs dollars, currencies mix.
// ─────────────────────────────────────────────────────────────────────────────
export function refundSmell(amount: number, currency: string, email: string): string {
  // Nothing stops a caller passing cents where dollars are expected,
  // currency 'usd' vs 'USD', or a malformed email. Validation is re-done
  // (or forgotten) at every call site.
  if (!email.includes('@')) throw new Error('invalid email');
  if (currency !== 'USD' && currency !== 'EUR') throw new Error('unsupported currency');
  return `Refunded ${amount} ${currency} to ${email}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// SMELL 4: Shotgun Surgery
// Cure: Consolidate — move the scattered knowledge into ONE place
// (Move Function / Combine Functions into Class).
// The tax rate lives in three functions; changing it means three edits
// (and you WILL forget one).
// ─────────────────────────────────────────────────────────────────────────────
export function quoteWithTaxSmell(subtotal: number): number {
  return subtotal * 1.0825; // tax rate copy #1
}

export function receiptWithTaxSmell(subtotal: number): string {
  return `Total incl. tax: $${(subtotal * 1.0825).toFixed(2)}`; // tax rate copy #2
}

export function refundWithTaxSmell(subtotal: number): number {
  return -(subtotal * 1.0825); // tax rate copy #3 — change the rate, edit 3 files
}

// Example usage — the smelly code WORKS; that is exactly why it survives.
console.log(placeOrderSmell([{ name: 'keyboard', price: 49.99, qty: 2 }], 6));
console.log(new ShippingLabelSmell().print(new CustomerData('Ada', 'Lovelace', '12 Analytical St', 'London', 'E1')));
console.log(refundSmell(25, 'USD', 'ada@example.com'));
console.log(quoteWithTaxSmell(100), receiptWithTaxSmell(100), refundWithTaxSmell(100));
