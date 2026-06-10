// ✅ Observer — the subject PUSHES changes to subscribers.
// No polling loops, no per-watcher shadow state, and adding a watcher
// never edits the subject (Open/Closed). Idiomatic TS: a tiny generic
// subject with full type inference for the event payload.

type Listener<T> = (event: T) => void;
type Unsubscribe = () => void;

export class Subject<T> {
  private readonly listeners = new Set<Listener<T>>();

  subscribe(listener: Listener<T>): Unsubscribe {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener); // easy, leak-free cleanup
  }

  notify(event: T): void {
    for (const listener of this.listeners) listener(event);
  }
}

// --- A domain subject: stock ticker -----------------------------------------
export interface PriceChange {
  readonly symbol: string;
  readonly previous: number;
  readonly current: number;
}

export class StockTicker {
  readonly priceChanged = new Subject<PriceChange>();

  constructor(
    readonly symbol: string,
    private currentPrice: number,
  ) {}

  get price(): number {
    return this.currentPrice;
  }

  // The ONLY place state changes — and it announces the change itself.
  setPrice(newPrice: number): void {
    if (newPrice === this.currentPrice) return;
    const previous = this.currentPrice;
    this.currentPrice = newPrice;
    this.priceChanged.notify({ symbol: this.symbol, previous, current: newPrice });
  }
}

// --- Runnable usage -----------------------------------------------------------
const acme = new StockTicker('ACME', 100);

// Watchers register themselves — the ticker knows nothing about them.
const stopDashboard = acme.priceChanged.subscribe(({ symbol, current }) => {
  console.log(`[dashboard] redraw ${symbol} chart at ${current}`);
});

acme.priceChanged.subscribe(({ symbol, previous, current }) => {
  if (current > 105) console.log(`[alerts] ${symbol} above 105! (was ${previous})`);
});

acme.priceChanged.subscribe(({ current, previous }) => {
  const arrow = current > previous ? '📈' : '📉';
  console.log(`[audit] ${arrow} ${previous} → ${current}`);
});

acme.setPrice(103); // dashboard + audit react
acme.setPrice(108); // all three react
acme.setPrice(108); // no change → nobody bothered

stopDashboard(); // unsubscribe is just calling the returned function
acme.setPrice(95); // dashboard stays silent now
