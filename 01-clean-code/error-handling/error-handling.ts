// ✅ Best Practice: custom Error subclasses, never swallowing errors,
// exhaustive `never` checks, and a Result<T, E> discriminated union
// for failures that are expected business outcomes rather than bugs.

type PaymentStatus = 'pending' | 'paid' | 'refunded';

// --- Custom error classes: instanceof-checkable, with stack traces ---

class PaymentError extends Error {}

class InvalidAmountError extends PaymentError {
  constructor(public readonly amount: number) {
    super(`Invalid payment amount: ${amount}`);
    this.name = 'InvalidAmountError';
  }
}

class AmountOverLimitError extends PaymentError {
  constructor(public readonly amount: number, public readonly limit: number) {
    super(`Amount ${amount} exceeds the limit of ${limit}`);
    this.name = 'AmountOverLimitError';
  }
}

// --- Exhaustive switch: the compiler flags any forgotten case ---

function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

function describeStatus(status: PaymentStatus): string {
  switch (status) {
    case 'pending':
      return 'Payment is on its way';
    case 'paid':
      return 'Payment received';
    case 'refunded':
      return 'Payment refunded';
    default:
      // If someone adds 'disputed' to PaymentStatus, this line stops compiling.
      return assertNever(status);
  }
}

// --- Result<T, E>: expected failures as values, not exceptions ---

type Result<T, E extends Error> = { ok: true; value: T } | { ok: false; error: E };

function chargeCard(amount: number): Result<string, PaymentError> {
  if (amount <= 0) {
    return { ok: false, error: new InvalidAmountError(amount) };
  }
  if (amount > 10_000) {
    return { ok: false, error: new AmountOverLimitError(amount, 10_000) };
  }
  return { ok: true, value: `charged-${amount}` };
}

function processPayment(amount: number): void {
  const result = chargeCard(amount);
  if (result.ok) {
    console.log('Receipt:', result.value); // narrowed to the success branch
  } else {
    // The failure is handled explicitly — never swallowed.
    console.error(`Payment failed (${result.error.name}): ${result.error.message}`);
  }
}

// Example usage
processPayment(120); // Receipt: charged-120
processPayment(-5); // Payment failed (InvalidAmountError): ...
processPayment(50_000); // Payment failed (AmountOverLimitError): ...
console.log(describeStatus('refunded')); // every status has a real answer

export {};
