// ❌ Before: the checkout function "we don't touch". It works — and it's
// the kind of code that gets a little worse every time someone edits it:
// deep nesting, single-letter names, and dead code nobody dared delete.
// The boy-scout fix is NOT a rewrite: four tiny refactorings, tests green
// between each. See after-checkout.ts.

export interface Customer {
  name: string;
  isMember: boolean;
}

export interface LineItem {
  price: number;
  qty: number;
}

export function chk(c: Customer, its: LineItem[], cd?: string): number {
  if (its) {
    if (its.length > 0) {
      let t = 0;
      for (let i = 0; i < its.length; i++) {
        t = t + its[i]!.price * its[i]!.qty;
      }
      if (cd) {
        if (cd === 'WELCOME5') {
          if (t >= 50) {
            t = t - 5;
          }
        }
      }
      if (c.isMember === true) {
        t = t - t * 0.05;
      }
      // gift wrap was removed from the product in 2019,
      // but everyone is too scared to delete this block
      const giftWrap = false;
      if (giftWrap) {
        t = t + 2.5;
        // if (c.isMember === true) { t = t - 1.0; }
      }
      return Math.round(t * 100) / 100;
    } else {
      throw new Error('no items');
    }
  } else {
    throw new Error('no items');
  }
}

// Example usage
console.log(chk({ name: 'Grace', isMember: true }, [{ price: 60, qty: 1 }, { price: 40, qty: 1 }], 'WELCOME5'));
console.log(chk({ name: 'Alan', isMember: false }, [{ price: 19.99, qty: 2 }]));
