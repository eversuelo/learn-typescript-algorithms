// ✅ Best Practice: narrow types with CHECKS the compiler can follow,
// instead of silencing it with assertions.

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled';

export interface Order {
  id: string;
  total: number;
  status: OrderStatus;
}

const ORDER_STATUSES: readonly OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled'];

// --- Built-in narrowing: typeof / instanceof / in ---------------------------
export function describeInput(input: unknown): string {
  if (typeof input === 'string') return `a string of length ${input.length}`;
  if (typeof input === 'number') return `the number ${input.toFixed(2)}`;
  if (input instanceof Date) return `a date: ${input.toISOString()}`;
  if (typeof input === 'object' && input !== null && 'id' in input) {
    return `an object with an id`; // `in` narrows by property presence
  }
  return 'something else';
}

// --- Custom type predicate: `x is Order` ------------------------------------
// A real runtime check that ALSO teaches the compiler what passed it.
export function isOrder(value: unknown): value is Order {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof (value as { id: unknown }).id === 'string' &&
    'total' in value &&
    typeof (value as { total: unknown }).total === 'number' &&
    'status' in value &&
    ORDER_STATUSES.includes((value as { status: OrderStatus }).status)
  );
}

// --- Assertion function: `asserts x is Order` --------------------------------
// Same check, throw-on-failure flavour: after the call, the type IS Order.
export function assertIsOrder(value: unknown): asserts value is Order {
  if (!isOrder(value)) {
    throw new Error(`Not a valid Order: ${JSON.stringify(value)}`);
  }
}

export function parseOrder(json: string): Order {
  const data: unknown = JSON.parse(json); // unknown, not `as Order`
  assertIsOrder(data); // garbage fails HERE, loudly
  return data; // narrowed to Order — no assertion needed
}

// --- Discriminated union + exhaustive `never` check --------------------------
export type PaymentEvent =
  | { kind: 'authorized'; amount: number }
  | { kind: 'captured'; amount: number; fee: number }
  | { kind: 'refunded'; reason: string };

function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

export function describeEvent(event: PaymentEvent): string {
  switch (event.kind) {
    case 'authorized':
      return `Authorized ${event.amount}`;
    case 'captured':
      return `Captured ${event.amount} (fee ${event.fee})`;
    case 'refunded':
      return `Refunded: ${event.reason}`;
    default:
      // Add a new kind to PaymentEvent and THIS LINE stops compiling —
      // the compiler points you at every switch that needs updating.
      return assertNever(event);
  }
}

// --- `satisfies`: validate against a type WITHOUT widening -------------------
// Typos and missing keys are compile errors (unlike Record<string, string>),
// but the value is NOT widened to the annotation (unlike a `:` annotation).
// `as const` keeps each value as its literal type, `satisfies` checks the
// shape — together: maximum precision AND validation.
export const statusColors = {
  pending: 'yellow',
  paid: 'green',
  shipped: 'blue', // a typo like 'shiped' would fail to compile
  cancelled: 'gray',
} as const satisfies Record<OrderStatus, string>;

// --- Usage -----------------------------------------------------------------

console.log(describeInput('hello'));
console.log(describeInput(3.14159));

const order = parseOrder('{"id":"A-1","total":100,"status":"paid"}');
console.log('parsed:', order.id, order.total);

console.log('isOrder({}) →', isOrder({}));
console.log(describeEvent({ kind: 'captured', amount: 100, fee: 2.9 }));

const color: 'blue' = statusColors.shipped; // literal type preserved
console.log('color for shipped:', color);
