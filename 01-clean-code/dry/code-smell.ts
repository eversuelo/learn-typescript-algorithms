// ❌ Code Smell: knowledge duplication. The same business rule —
// "sum the lines, then apply VAT" — is copy-pasted into three places.
// When the VAT rate changed last year, someone updated two of them…

interface InvoiceLine {
  description: string;
  unitPrice: number;
  quantity: number;
}

function calculateInvoiceTotal(lines: InvoiceLine[]): number {
  let total = 0;
  for (const line of lines) {
    total += line.unitPrice * line.quantity;
  }
  return total * 1.21; // VAT hardcoded — copy #1
}

function calculateQuoteTotal(lines: InvoiceLine[]): number {
  let total = 0;
  for (const line of lines) {
    total += line.unitPrice * line.quantity;
  }
  return total * 1.21; // copy #2 — same rule, second place to forget
}

function calculateCreditNoteTotal(lines: InvoiceLine[]): number {
  let total = 0;
  for (const line of lines) {
    total += line.unitPrice * line.quantity;
  }
  return -(total * 1.16); // copy #3 — STALE: still uses the old VAT rate!
}

// Example usage
const lines: InvoiceLine[] = [
  { description: 'Consulting', unitPrice: 100, quantity: 2 },
  { description: 'Hosting', unitPrice: 25, quantity: 1 },
];

console.log('Invoice total:', calculateInvoiceTotal(lines)); // 272.25
console.log('Quote total:', calculateQuoteTotal(lines)); // 272.25
console.log('Credit note:', calculateCreditNoteTotal(lines)); // -261 — wrong tax!

export {};
