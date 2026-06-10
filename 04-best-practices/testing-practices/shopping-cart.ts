// ✅ ShoppingCart — a small domain class BUILT TEST-FIRST.
// Read shopping-cart.test.ts alongside this file: each capability below
// exists because a failing (RED) test demanded it first.
// The CouponRepository port exists so tests can inject a FAKE (see the
// test doubles section) instead of mocking internals.

export interface CartItem {
  readonly sku: string;
  readonly name: string;
  readonly unitPrice: number;
  readonly quantity: number;
}

// Port: where coupons come from is not the cart's business.
export interface CouponRepository {
  findDiscountPercent(code: string): number | undefined;
}

// A production-grade FAKE: real behavior, in-memory storage.
// Used both as the default implementation and as the test double.
export class InMemoryCouponRepository implements CouponRepository {
  constructor(private readonly coupons: Record<string, number> = { SAVE10: 10 }) {}

  findDiscountPercent(code: string): number | undefined {
    return this.coupons[code];
  }
}

export class ShoppingCart {
  private readonly itemsBySku = new Map<string, CartItem>();
  private discountPercent = 0;

  constructor(private readonly coupons: CouponRepository = new InMemoryCouponRepository()) {}

  add(item: CartItem): void {
    if (item.quantity <= 0) throw new Error('Quantity must be positive');
    if (item.unitPrice < 0) throw new Error('Unit price cannot be negative');
    const existing = this.itemsBySku.get(item.sku);
    this.itemsBySku.set(
      item.sku,
      existing ? { ...existing, quantity: existing.quantity + item.quantity } : item,
    );
  }

  remove(sku: string): void {
    this.itemsBySku.delete(sku);
  }

  get items(): readonly CartItem[] {
    return [...this.itemsBySku.values()];
  }

  get subtotal(): number {
    return this.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }

  get total(): number {
    return this.subtotal * (1 - this.discountPercent / 100);
  }

  applyCoupon(code: string): boolean {
    const percent = this.coupons.findDiscountPercent(code);
    if (percent === undefined) return false;
    this.discountPercent = percent;
    return true;
  }
}

// --- Runnable usage --------------------------------------------------------
const cart = new ShoppingCart();
cart.add({ sku: 'TS-101', name: 'TypeScript Handbook', unitPrice: 30, quantity: 1 });
cart.add({ sku: 'MUG-7', name: 'Compiler Mug', unitPrice: 10, quantity: 2 });
console.log('Subtotal:', cart.subtotal); // 50
console.log('Coupon accepted?', cart.applyCoupon('SAVE10')); // true
console.log('Total:', cart.total); // 45
