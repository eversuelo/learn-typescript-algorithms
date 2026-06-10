// ❌ Code Smell: floating promises, swallowed rejections, accidental serialism.
// All "I/O" here is faked with setTimeout — no network needed.

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function fetchPrice(sku: string): Promise<number> {
  await delay(100); // pretend HTTP call
  return sku.length * 10;
}

async function writeAuditLog(entry: string): Promise<void> {
  await delay(50);
  if (entry.includes('forbidden')) throw new Error(`Audit rejected: ${entry}`);
  console.log('  [audit] persisted:', entry);
}

// Safety net ONLY so this demo file can show the escape without crashing Node:
process.on('unhandledRejection', (reason) => {
  console.log('  💥 UNHANDLED REJECTION escaped:', (reason as Error).message);
});

// 🚩 Smell 1: floating promise — fire-and-forget, completion & errors are lost.
async function checkoutSmell(): Promise<void> {
  writeAuditLog('checkout started'); // ⚠️ not awaited!
  console.log('Checkout "done" — but the audit log above has not finished yet.');
}

// 🚩 Smell 2: try/catch around a NON-awaited call catches nothing.
async function refreshCacheSmell(): Promise<void> {
  try {
    writeAuditLog('forbidden operation'); // rejects LATER, outside this try
  } catch {
    console.log('This line never runs — the rejection escapes the try/catch.');
  }
}

// 🚩 Smell 3: await inside a for-loop for INDEPENDENT work → serial, slow.
async function priceReportSmell(skus: string[]): Promise<number[]> {
  const prices: number[] = [];
  for (const sku of skus) {
    prices.push(await fetchPrice(sku)); // each 100ms waits for the previous one
  }
  return prices;
}

// --- Runnable usage --------------------------------------------------------
console.log('--- Smell 1: floating promise (note the log order) ---');
await checkoutSmell();
await delay(80); // give the orphaned promise time to finish printing

console.log('--- Smell 2: swallowed/escaped rejection ---');
await refreshCacheSmell();
await delay(80); // the unhandledRejection handler fires in this gap

console.log('--- Smell 3: sequential awaits for independent work ---');
const start = Date.now();
await priceReportSmell(['tee', 'mug', 'cap']);
console.log(`3 independent 100ms lookups took ~${Date.now() - start}ms (serial!)`);

export {};
