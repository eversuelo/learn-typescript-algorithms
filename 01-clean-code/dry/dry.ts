// ✅ Best Practice: extract *knowledge* duplication into one place
// (a generic helper + a single VAT rule), but leave *incidental*
// duplication alone — things that merely look alike today must stay
// free to evolve apart tomorrow.

interface InvoiceLine {
  description: string;
  unitPrice: number;
  quantity: number;
}

// One generic helper replaces every hand-rolled summing loop.
function sumBy<T>(items: readonly T[], selectAmount: (item: T) => number): number {
  return items.reduce((sum, item) => sum + selectAmount(item), 0);
}

// The VAT rule now lives in exactly ONE place.
const VAT_RATE = 0.21;

function totalWithVat(lines: readonly InvoiceLine[]): number {
  const net = sumBy(lines, (line) => line.unitPrice * line.quantity);
  return net * (1 + VAT_RATE);
}

const calculateInvoiceTotal = (lines: readonly InvoiceLine[]): number => totalWithVat(lines);
const calculateQuoteTotal = (lines: readonly InvoiceLine[]): number => totalWithVat(lines);
const calculateCreditNoteTotal = (lines: readonly InvoiceLine[]): number => -totalWithVat(lines);

// --- When DRY is WRONG: incidental duplication ---
// These two rules both say "must be at least 8 characters", but they are
// DIFFERENT knowledge: one comes from the security policy, the other from
// the marketing team. Merging them into MIN_LENGTH = 8 would couple two
// concepts that change for different reasons. Keep them separate.

const MIN_PASSWORD_LENGTH = 8; // security policy — may become 12 next audit
const MIN_USERNAME_LENGTH = 8; // product decision — may become 3 next sprint

function isValidPassword(password: string): boolean {
  return password.length >= MIN_PASSWORD_LENGTH;
}

function isValidUsername(username: string): boolean {
  return username.length >= MIN_USERNAME_LENGTH;
}

// Example usage
const lines: InvoiceLine[] = [
  { description: 'Consulting', unitPrice: 100, quantity: 2 },
  { description: 'Hosting', unitPrice: 25, quantity: 1 },
];

console.log('Invoice total:', calculateInvoiceTotal(lines)); // 272.25
console.log('Quote total:', calculateQuoteTotal(lines)); // 272.25
console.log('Credit note:', calculateCreditNoteTotal(lines)); // -272.25 — always in sync
console.log('Password ok:', isValidPassword('s3cret-pass'));
console.log('Username ok:', isValidUsername('ada'));

export {};
