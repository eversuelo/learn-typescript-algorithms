// ✅ Strategy — interchangeable algorithms behind one interface.
// The carrier-specific knowledge from the code smell's three duplicated
// switches now lives in ONE object per carrier. Adding a carrier = adding
// one entry; no existing function changes (Open/Closed).
// Idiomatic TS: strategies are plain objects (or even bare functions) in a
// typed map — no class hierarchy required.

export type Carrier = 'ups' | 'fedex' | 'dhl';

export interface ShippingStrategy {
  cost(weightKg: number): number;
  eta(): string;
  trackingUrl(code: string): string;
}

// One cohesive home per carrier — was three scattered switch arms each.
export const shippingStrategies = {
  ups: {
    cost: (weightKg) => 5 + weightKg * 1.5,
    eta: () => '5 business days',
    trackingUrl: (code) => `https://ups.example/track/${code}`,
  },
  fedex: {
    cost: (weightKg) => 8 + weightKg * 1.2,
    eta: () => '3 business days',
    trackingUrl: (code) => `https://fedex.example/t?c=${code}`,
  },
  dhl: {
    cost: (weightKg) => 10 + weightKg * 1.0,
    eta: () => '2 business days',
    trackingUrl: (code) => `https://dhl.example/${code}`,
  },
} satisfies Record<Carrier, ShippingStrategy>;

// The context: works with ANY strategy, never switches on a type tag.
export function quoteShipment(
  strategy: ShippingStrategy,
  weightKg: number,
  trackingCode: string,
): string {
  const cost = strategy.cost(weightKg).toFixed(2);
  return `$${cost} — arrives in ${strategy.eta()} — track: ${strategy.trackingUrl(trackingCode)}`;
}

// When the algorithm is a SINGLE function, skip the interface entirely:
// a function map IS the strategy pattern in TypeScript.
export const discountStrategies: Record<'none' | 'student' | 'bulk', (total: number) => number> = {
  none: (total) => total,
  student: (total) => total * 0.9,
  bulk: (total) => (total > 100 ? total * 0.8 : total),
};

// --- Runnable usage --------------------------------------------------------
const carrier: Carrier = 'fedex';
console.log('FedEx quote:', quoteShipment(shippingStrategies[carrier], 2, 'AB123'));
console.log('DHL quote  :', quoteShipment(shippingStrategies.dhl, 2, 'AB123'));

// Swapping behavior at runtime is just picking a different value:
const customerType = 'student' as const;
console.log('Student pays:', discountStrategies[customerType](50));
console.log('Bulk pays   :', discountStrategies.bulk(200));
