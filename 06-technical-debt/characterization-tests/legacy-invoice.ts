// ❌ Legacy code: calculateInvoice() — in production for 9 years, zero tests.
// Tangled conditionals, magic numbers, and at least one behavior nobody can
// explain but somebody probably depends on. DO NOT "clean this up" first.
// First: pin its behavior with characterization tests. THEN refactor.

export interface InvoiceLine {
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceOptions {
  customerType: 'retail' | 'wholesale';
  state: string;
  coupon?: string;
}

export function calculateInvoice(lines: InvoiceLine[], opts: InvoiceOptions): number {
  let total = 0;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]!;
    if (l.quantity > 0) {
      let lt = l.quantity * l.unitPrice;
      if (l.quantity >= 10) {
        lt = lt * 0.97; // magic number: bulk discount? added 2019, no ticket
      }
      total += Math.round(lt * 100) / 100;
    } else {
      // SURPRISE: zero-quantity lines still add 50¢.
      // A "handling fee"? A bug? Downstream billing reconciles against this.
      total += 0.5;
    }
  }
  if (opts.customerType === 'wholesale') {
    if (total > 500) {
      // SURPRISE: strictly greater than 500 — exactly 500.00 gets NO discount.
      // SURPRISE: Math.floor, not Math.round — the discount always rounds
      // AGAINST the customer by up to a cent. Load-bearing? Unknown.
      total = Math.floor(total * 0.9 * 100) / 100;
    }
  }
  if (opts.state === 'CA') {
    total = total + total * 0.0725;
  } else {
    if (opts.state === 'NY') {
      total = total + total * 0.04;
    }
  }
  if (opts.coupon === 'SAVE10') {
    // SURPRISE: flat $10 off with NO floor — small invoices can go NEGATIVE.
    // Accounting treats negative invoices as credit memos. Changing this
    // "obvious bug" would silently break their import job.
    total = total - 10;
  }
  return Math.round(total * 100) / 100;
}

// Example usage
console.log(calculateInvoice([{ sku: 'KB-01', quantity: 2, unitPrice: 19.99 }], { customerType: 'retail', state: 'TX' }));
console.log(calculateInvoice([{ sku: 'KB-01', quantity: 1, unitPrice: 5 }], { customerType: 'retail', state: 'TX', coupon: 'SAVE10' }));
