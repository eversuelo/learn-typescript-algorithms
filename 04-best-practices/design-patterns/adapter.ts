// ✅ Adapter — wrap an incompatible interface so client code never knows.
// The legacy gateway speaks (cents, UPPERCASE codes); our app speaks
// ({ amount, currency }). The conversion lives in EXACTLY ONE place —
// the adapter — instead of being re-implemented at every call site
// (where one of them inevitably forgets Math.round).

// --- The interface OUR application wants (the "target") -------------------
export interface Payment {
  readonly amount: number; // decimal: 19.99
  readonly currency: string; // lowercase: 'usd'
}

export interface PaymentProcessor {
  pay(payment: Payment): PaymentReceipt;
}

export interface PaymentReceipt {
  readonly ok: boolean;
  readonly reference: string;
}

// --- The incompatible class we cannot change (the "adaptee") ---------------
// Third-party SDK / ancient internal module: cents + uppercase ISO codes.
export class LegacyPaymentGateway {
  makePayment(amountInCents: number, currencyCode: string): string {
    if (!Number.isInteger(amountInCents)) {
      throw new Error(`Legacy gateway needs integer cents, got ${amountInCents}`);
    }
    return `LEGACY-OK:${amountInCents}:${currencyCode}`;
  }
}

// --- The adapter ------------------------------------------------------------
export class LegacyGatewayAdapter implements PaymentProcessor {
  constructor(private readonly gateway: LegacyPaymentGateway) {}

  pay(payment: Payment): PaymentReceipt {
    // All impedance matching happens here, once, tested once:
    const cents = Math.round(payment.amount * 100);
    const code = payment.currency.toUpperCase();
    const reference = this.gateway.makePayment(cents, code);
    return { ok: reference.startsWith('LEGACY-OK'), reference };
  }
}

// --- Client code: depends ONLY on PaymentProcessor --------------------------
export function checkout(processor: PaymentProcessor, total: number): string {
  const receipt = processor.pay({ amount: total, currency: 'usd' });
  return receipt.ok ? `Paid ✔ (${receipt.reference})` : 'Payment failed';
}

// --- Runnable usage ----------------------------------------------------------
const processor: PaymentProcessor = new LegacyGatewayAdapter(new LegacyPaymentGateway());

console.log(checkout(processor, 19.99)); // rounding handled by the adapter
console.log(checkout(processor, 0.1 + 0.2)); // 0.30000000000000004 → 30 cents, safely

// Tomorrow we swap in a modern gateway by writing ONE new PaymentProcessor —
// `checkout` and every other client stay untouched.
