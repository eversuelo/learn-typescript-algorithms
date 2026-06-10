// ❌ Code Smell: type assertions (`as`) everywhere + a non-exhaustive switch.
// Assertions don't CHECK anything — they silence the compiler and move the
// failure to runtime, usually somewhere far from the real cause.

interface Order {
  id: string;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'cancelled';
}

// Smell #1: "parsing" by assertion. If the JSON is garbage, `order` is
// garbage WITH a type that claims otherwise. No error here — it explodes
// later, in code that trusted the type.
function parseOrder(json: string): Order {
  return JSON.parse(json) as Order; // hope-driven development
}

// Smell #2: asserting our way through unknown input instead of narrowing.
function describeInput(input: unknown): string {
  // "I'm sure it's a string" — the compiler can't verify any of this.
  const s = input as string;
  return `input has length ${s.length ?? '???'}`;
}

// Smell #3: non-exhaustive switch with a silent default. When the team
// added 'cancelled' last sprint, this function kept compiling — and now
// quietly mislabels cancelled orders as "Unknown".
function statusLabel(status: Order['status']): string {
  switch (status) {
    case 'pending':
      return 'Awaiting payment';
    case 'paid':
      return 'Payment received';
    case 'shipped':
      return 'On its way';
    default:
      return 'Unknown'; // 'cancelled' falls in here forever, silently
  }
}

// Smell #4: a config typed so widely that typos pass — or asserted so the
// annotation destroys the literal types we wanted to keep.
const statusColors = {
  pending: 'yellow',
  paid: 'green',
  shiped: 'blue', // typo! nobody noticed: Record<string, string> allows it
  cancelled: 'gray',
} as Record<string, string>;

// --- Usage -----------------------------------------------------------------

const ok = parseOrder('{"id":"A-1","total":100,"status":"paid"}');
console.log(statusLabel(ok.status)); // 'Payment received'

// Garbage in, "Order" out — the assertion lied:
const broken = parseOrder('{"oops":true}');
console.log('broken.total =', broken.total); // undefined, typed as number!

console.log(describeInput(42)); // "input has length ???" — asserted wrong

console.log(statusLabel('cancelled')); // 'Unknown' — silently wrong
console.log('color for shipped:', statusColors['shipped']); // undefined (typo upstream)

export {};
