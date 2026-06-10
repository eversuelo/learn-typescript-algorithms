// ❌ Code Smell: throwing raw strings, swallowing errors,
// and a switch whose `default` silently absorbs future cases.

type PaymentStatus = 'pending' | 'paid' | 'refunded';

function chargeCard(amount: number): string {
  if (amount <= 0) {
    // Throwing a string: no stack trace, no instanceof, no error hierarchy.
    throw 'Invalid amount';
  }
  if (amount > 10_000) {
    // A different throw "type" in the same function — callers can't tell them apart.
    throw { code: 422, msg: 'Amount over limit' };
  }
  return `charged-${amount}`;
}

function describeStatus(status: PaymentStatus): string {
  switch (status) {
    case 'pending':
      return 'Payment is on its way';
    case 'paid':
      return 'Payment received';
    default:
      // 'refunded' falls in here today. When someone adds 'disputed'
      // to PaymentStatus, the compiler stays silent and users see "Unknown".
      return 'Unknown status';
  }
}

function processPayment(amount: number): void {
  try {
    const receipt = chargeCard(amount);
    console.log('Receipt:', receipt);
  } catch {
    // Swallowed. The payment failed and NOBODY will ever know why.
  }
}

// Example usage
processPayment(120); // works
processPayment(-5); // fails silently — the worst possible outcome
console.log(describeStatus('refunded')); // "Unknown status" — a lie

export {};
