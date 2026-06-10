// ❌ Code Smell: the problems the four patterns solve, in one file.
// Section 1 → motivates FACTORY + STRATEGY
// Section 2 → motivates ADAPTER
// Section 3 → motivates OBSERVER

// =============================================================
// 🚩 Section 1: switch-on-type sprawl (Factory / Strategy problem)
// The SAME switch on `carrier` is copy-pasted into every function.
// Adding a carrier means hunting down every switch in the codebase.
// =============================================================
type Carrier = 'ups' | 'fedex' | 'dhl';

function shippingCostSmell(carrier: Carrier, weightKg: number): number {
  switch (carrier) {
    case 'ups': return 5 + weightKg * 1.5;
    case 'fedex': return 8 + weightKg * 1.2;
    case 'dhl': return 10 + weightKg * 1.0;
  }
}

function deliveryEtaSmell(carrier: Carrier): string {
  switch (carrier) { // 🚩 the same switch, AGAIN
    case 'ups': return '5 business days';
    case 'fedex': return '3 business days';
    case 'dhl': return '2 business days';
  }
}

function trackingUrlSmell(carrier: Carrier, code: string): string {
  switch (carrier) { // 🚩 and AGAIN — three places to touch per new carrier
    case 'ups': return `https://ups.example/track/${code}`;
    case 'fedex': return `https://fedex.example/t?c=${code}`;
    case 'dhl': return `https://dhl.example/${code}`;
  }
}

// =============================================================
// 🚩 Section 2: incompatible-interface hack (Adapter problem)
// A legacy gateway speaks cents + uppercase codes; our app speaks
// decimal amounts. The conversion is INLINED at every call site.
// =============================================================
class LegacyPaymentGateway {
  makePayment(amountInCents: number, currencyCode: string): string {
    return `LEGACY-OK:${amountInCents}:${currencyCode}`;
  }
}

const legacyGateway = new LegacyPaymentGateway();

function payInvoiceSmell(amount: number, currency: string): string {
  // 🚩 conversion logic duplicated wherever someone needs to pay
  return legacyGateway.makePayment(Math.round(amount * 100), currency.toUpperCase());
}

function payRefundSmell(amount: number, currency: string): string {
  // 🚩 same conversion, re-implemented — one site forgot Math.round once...
  return legacyGateway.makePayment(amount * 100, currency.toUpperCase());
}

// =============================================================
// 🚩 Section 3: manual change-polling (Observer problem)
// Interested parties must POLL the stock price every tick and diff
// against their own remembered copy. N watchers = N polling loops.
// =============================================================
const stock = { symbol: 'ACME', price: 100 };

let lastSeenByDashboard = stock.price;
let lastSeenByAlerts = stock.price;

function tickSmell(newPrice: number): void {
  stock.price = newPrice;
  // 🚩 every watcher re-checks and keeps its own shadow state
  if (stock.price !== lastSeenByDashboard) {
    console.log(`[dashboard] redraw chart at ${stock.price}`);
    lastSeenByDashboard = stock.price;
  }
  if (stock.price !== lastSeenByAlerts) {
    if (stock.price > 105) console.log(`[alerts] ACME above 105!`);
    lastSeenByAlerts = stock.price;
  }
  // 🚩 adding a watcher means EDITING this function — open for modification
}

// --- Runnable usage --------------------------------------------------------
console.log('Cost:', shippingCostSmell('fedex', 2), '| ETA:', deliveryEtaSmell('fedex'));
console.log('Track:', trackingUrlSmell('fedex', 'AB123'));
console.log('Pay:', payInvoiceSmell(19.99, 'usd'));
console.log('Refund:', payRefundSmell(19.99, 'usd')); // 1999.0000000000002 cents 😱
tickSmell(103);
tickSmell(108);

export {};
