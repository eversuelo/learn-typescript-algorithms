// ✅ The same four smells, cured — one labelled section per refactoring.

// ─────────────────────────────────────────────────────────────────────────────
// CURE 1: Extract Function (fixes Long Method)
// Each helper has one job and a name that documents it.
// ─────────────────────────────────────────────────────────────────────────────
export interface OrderItem {
  name: string;
  price: number;
  qty: number;
}

function assertValidOrder(items: OrderItem[]): void {
  if (items.length === 0) throw new Error('empty order');
  for (const item of items) {
    if (item.price < 0) throw new Error(`bad price for ${item.name}`);
    if (item.qty < 1) throw new Error(`bad qty for ${item.name}`);
  }
}

function orderSubtotal(items: OrderItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function loyaltyDiscountRate(memberYears: number): number {
  if (memberYears >= 5) return 0.1;
  if (memberYears >= 1) return 0.05;
  return 0;
}

export function placeOrder(items: OrderItem[], memberYears: number): string {
  assertValidOrder(items);
  const subtotal = orderSubtotal(items);
  const total = subtotal * (1 - loyaltyDiscountRate(memberYears));
  return `ORDER: ${items.length} line(s), total $${total.toFixed(2)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// CURE 2: Move Method (fixes Feature Envy)
// The label logic moved ONTO Customer — the class that owns the data.
// ─────────────────────────────────────────────────────────────────────────────
export class Customer {
  constructor(
    private firstName: string,
    private lastName: string,
    private street: string,
    private city: string,
    private zip: string,
  ) {}

  shippingLabel(): string {
    const fullName = `${this.firstName} ${this.lastName}`.toUpperCase();
    return `${fullName}\n${this.street}, ${this.city} ${this.zip}`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CURE 3: Replace Primitive with Value Object (fixes Primitive Obsession)
// Money and Email validate ONCE, at construction — invalid values cannot exist.
// ─────────────────────────────────────────────────────────────────────────────
export class Money {
  constructor(
    public readonly amount: number,
    public readonly currency: 'USD' | 'EUR', // the type system enforces the rule
  ) {}

  toString(): string {
    return `${this.amount} ${this.currency}`;
  }
}

export class Email {
  readonly value: string;

  constructor(value: string) {
    if (!value.includes('@')) throw new Error('invalid email');
    this.value = value;
  }
}

export function refund(amount: Money, to: Email): string {
  return `Refunded ${amount.toString()} to ${to.value}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// CURE 4: Consolidate the knowledge (fixes Shotgun Surgery)
// The tax rate lives in exactly ONE place. Change it once, every caller follows.
// ─────────────────────────────────────────────────────────────────────────────
export const SALES_TAX_RATE = 0.0825;

export function withTax(subtotal: number): number {
  return subtotal * (1 + SALES_TAX_RATE);
}

export function quoteWithTax(subtotal: number): number {
  return withTax(subtotal);
}

export function receiptWithTax(subtotal: number): string {
  return `Total incl. tax: $${withTax(subtotal).toFixed(2)}`;
}

export function refundWithTax(subtotal: number): number {
  return -withTax(subtotal);
}

// Example usage — identical behavior, radically cheaper to change.
console.log(placeOrder([{ name: 'keyboard', price: 49.99, qty: 2 }], 6));
console.log(new Customer('Ada', 'Lovelace', '12 Analytical St', 'London', 'E1').shippingLabel());
console.log(refund(new Money(25, 'USD'), new Email('ada@example.com')));
console.log(quoteWithTax(100), receiptWithTax(100), refundWithTax(100));
