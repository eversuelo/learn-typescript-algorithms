// ✅ Best Practice: every promise is awaited (or explicitly voided),
// errors are caught WHERE the await happens, independent work runs in
// parallel, and slow tasks get an AbortController-based timeout.

const delay = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new Error('aborted before start'));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new Error('aborted'));
      },
      { once: true },
    );
  });

async function fetchPrice(sku: string, signal?: AbortSignal): Promise<number> {
  await delay(100, signal); // pretend HTTP call that honors cancellation
  return sku.length * 10;
}

async function writeAuditLog(entry: string): Promise<void> {
  await delay(50);
  if (entry.includes('forbidden')) throw new Error(`Audit rejected: ${entry}`);
  console.log('  [audit] persisted:', entry);
}

// ✅ Await it — or, if fire-and-forget is truly intended, say so with
// `void promise.catch(...)` so failures are still handled.
export async function checkout(): Promise<void> {
  await writeAuditLog('checkout started'); // completion guaranteed before we continue
  console.log('Checkout done — audit log is on disk.');
}

// ✅ try/catch around the AWAIT — the rejection lands inside the catch.
export async function refreshCache(): Promise<void> {
  try {
    await writeAuditLog('forbidden operation');
  } catch (error) {
    console.log('Caught where it belongs:', (error as Error).message);
  }
}

// ✅ Independent work → start everything, then await together.
// Promise.all = fail-fast (one rejection rejects all).
export async function priceReport(skus: string[]): Promise<number[]> {
  return Promise.all(skus.map((sku) => fetchPrice(sku)));
}

// ✅ Promise.allSettled when partial failure is acceptable: inspect each result.
export async function priceReportBestEffort(skus: string[]): Promise<string[]> {
  const results = await Promise.allSettled(skus.map((sku) => fetchPrice(sku)));
  return results.map((result, i) =>
    result.status === 'fulfilled' ? `${skus[i]}: $${result.value}` : `${skus[i]}: failed`,
  );
}

// ✅ Timeout with AbortController: abort the underlying work, don't just race it.
export async function withTimeout<T>(
  task: (signal: AbortSignal) => Promise<T>,
  ms: number,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await task(controller.signal);
  } finally {
    clearTimeout(timer); // always clean up the timer
  }
}

// --- Runnable usage --------------------------------------------------------
console.log('--- Awaited audit log (correct ordering) ---');
await checkout();

console.log('--- Rejection caught at the await ---');
await refreshCache();

console.log('--- Parallel awaits for independent work ---');
const start = Date.now();
console.log('Prices:', await priceReport(['tee', 'mug', 'cap']));
console.log(`3 independent 100ms lookups took ~${Date.now() - start}ms (parallel!)`);

console.log('Best effort:', await priceReportBestEffort(['tee', 'hoodie']));

console.log('--- AbortController timeout ---');
try {
  await withTimeout((signal) => fetchPrice('slow-warehouse-sku', signal), 30);
} catch (error) {
  console.log('Timed out as expected:', (error as Error).message);
}
console.log('In time:', await withTimeout((signal) => fetchPrice('mug', signal), 500));
