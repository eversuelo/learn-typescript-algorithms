// ✅ Best Practice: TypeScript 5 STANDARD (stage-3 ECMAScript) decorators.
// The cross-cutting concern is written ONCE and applied declaratively.
// NOTE: this is NOT the legacy `experimentalDecorators` API — standard
// decorators work out of the box, no tsconfig flag needed.

type Method<This, Args extends unknown[], Return> = (this: This, ...args: Args) => Return;

// --- Method decorator FACTORY: @logged(label) -------------------------------
// A factory takes options and returns the actual decorator. The decorator
// receives the original method + a context object, and returns a replacement.
function logged(label: string) {
  return function <This, Args extends unknown[], Return>(
    original: Method<This, Args, Return>,
    context: ClassMethodDecoratorContext<This, Method<This, Args, Return>>,
  ): Method<This, Args, Return> {
    const name = String(context.name);
    return function (this: This, ...args: Args): Return {
      console.log(`[${label}] → ${name}(${args.map((a) => JSON.stringify(a)).join(', ')})`);
      const start = performance.now();
      const result = original.call(this, ...args);
      console.log(`[${label}] ← ${name} took ${(performance.now() - start).toFixed(2)}ms`);
      return result;
    };
  };
}

// --- Method decorator FACTORY: @deprecated(message) -------------------------
function deprecated(message: string) {
  return function <This, Args extends unknown[], Return>(
    original: Method<This, Args, Return>,
    context: ClassMethodDecoratorContext<This, Method<This, Args, Return>>,
  ): Method<This, Args, Return> {
    return function (this: This, ...args: Args): Return {
      console.warn(`DEPRECATED: ${String(context.name)} — ${message}`);
      return original.call(this, ...args);
    };
  };
}

// --- Plain method decorator (no factory): @memoize --------------------------
function memoize<This, Args extends unknown[], Return>(
  original: Method<This, Args, Return>,
  _context: ClassMethodDecoratorContext<This, Method<This, Args, Return>>,
): Method<This, Args, Return> {
  const cache = new Map<string, Return>();
  return function (this: This, ...args: Args): Return {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, original.call(this, ...args));
    return cache.get(key)!;
  };
}

// --- Class decorator: @frozen — locks the prototype against monkey-patching -
// We defer the freeze with context.addInitializer so it runs AFTER the class
// is fully set up (freezing immediately would block decorator metadata).
function frozen<T extends abstract new (...args: never[]) => unknown>(
  _target: T,
  context: ClassDecoratorContext<T>,
): void {
  context.addInitializer(function (this: T): void {
    Object.freeze(this);
    Object.freeze(this.prototype);
  });
}

// --- The service: pure business logic, concerns applied declaratively -------

@frozen
class PaymentService {
  @logged('payments')
  processPayment(amount: number): string {
    return `payment-${amount.toFixed(2)}`; // ONLY the actual logic remains
  }

  @logged('payments')
  refund(paymentId: string): boolean {
    return paymentId.startsWith('payment-');
  }

  @memoize
  getBalance(accountId: string): number {
    console.log(`  (computing balance for ${accountId}...)`);
    return accountId.length * 100;
  }

  @deprecated('use processPayment instead')
  @logged('payments')
  legacyCharge(amount: number): string {
    return this.processPayment(amount);
  }
}

// --- Usage -----------------------------------------------------------------

const service = new PaymentService();
console.log(service.processPayment(99.95));
console.log(service.refund('payment-99.95'));
console.log(service.getBalance('acc-42')); // computes
console.log(service.getBalance('acc-42')); // cache hit — no "(computing...)" line
console.log(service.legacyCharge(10)); // warns once, then delegates

export {};
