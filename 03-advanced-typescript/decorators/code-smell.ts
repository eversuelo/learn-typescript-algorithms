// ❌ Code Smell: a cross-cutting concern (logging + timing) copy-pasted
// into EVERY method. The business logic is 1 line per method — the other
// 6 lines are the same boilerplate, duplicated again and again.
// Change the log format once? Edit every single method.

class PaymentService {
  processPayment(amount: number): string {
    console.log(`→ processPayment(${amount})`); // boilerplate
    const start = performance.now(); // boilerplate
    const result = `payment-${amount.toFixed(2)}`; // ← the actual logic
    const ms = (performance.now() - start).toFixed(2); // boilerplate
    console.log(`← processPayment took ${ms}ms`); // boilerplate
    return result;
  }

  refund(paymentId: string): boolean {
    console.log(`→ refund(${paymentId})`); // boilerplate (copy #2)
    const start = performance.now(); // boilerplate
    const result = paymentId.startsWith('payment-'); // ← the actual logic
    const ms = (performance.now() - start).toFixed(2); // boilerplate
    console.log(`← refund took ${ms}ms`); // boilerplate
    return result;
  }

  // Copy #3 — and the copy already drifted: this one forgot the timing,
  // and the arrow is different. Nobody will ever notice.
  getBalance(accountId: string): number {
    console.log(`-> getBalance(${accountId})`); // drifted format
    const result = accountId.length * 100; // ← the actual logic
    console.log(`<- getBalance done`); // no timing here
    return result;
  }

  // Copy #4 — the deprecation warning is ALSO hand-rolled inline.
  legacyCharge(amount: number): string {
    console.warn('legacyCharge is deprecated, use processPayment'); // boilerplate
    console.log(`→ legacyCharge(${amount})`); // boilerplate
    const start = performance.now(); // boilerplate
    const result = `payment-${amount.toFixed(2)}`; // ← the actual logic
    const ms = (performance.now() - start).toFixed(2); // boilerplate
    console.log(`← legacyCharge took ${ms}ms`); // boilerplate
    return result;
  }
}

// --- Usage -----------------------------------------------------------------

const service = new PaymentService();
console.log(service.processPayment(99.95));
console.log(service.refund('payment-99.95'));
console.log(service.getBalance('acc-42'));
console.log(service.legacyCharge(10));

export {};
