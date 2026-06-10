// ✅ Best Practice: self-documenting code, plus the few comments that
// actually earn their place — WHY explanations, warnings, and TSDoc
// on the public API. Everything else is said by the code itself.

// A named constant replaces the "what is 1.21?" comment entirely.
const VAT_RATE = 0.21;

interface InvoiceData {
  id: number;
  customer: string;
  netAmount: number;
}

/**
 * Calculates the gross total of an invoice (net amount + VAT).
 *
 * @param invoice - The invoice with its net (pre-tax) amount.
 * @returns The total including VAT, rounded to cents.
 */
export function totalWithVat(invoice: InvoiceData): number {
  return roundToCents(invoice.netAmount * (1 + VAT_RATE));
}

// WHY comment: explains a non-obvious decision the code alone can't convey.
// We round with integer math because IEEE-754 floats make
// 0.1 + 0.2 !== 0.3 — and accountants do not appreciate that.
function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/**
 * Formats an invoice line for customer-facing documents.
 *
 * @remarks
 * WARNING: the wording "VAT included" is required on Spanish invoices —
 * do not remove it without checking with the billing team.
 */
export function describeInvoice(invoice: InvoiceData): string {
  const total = totalWithVat(invoice);
  return `Invoice #${invoice.id} for ${invoice.customer}: ${total.toFixed(2)} (VAT included)`;
}

// Example usage — no comments needed: the names narrate the story
const invoice: InvoiceData = { id: 1, customer: 'Ada Lovelace', netAmount: 100 };

console.log(describeInvoice(invoice));
console.log('Total with VAT:', totalWithVat(invoice));
