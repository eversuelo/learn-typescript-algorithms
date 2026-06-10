// ✅ Modern: the new implementation growing around the legacy trunk.
// One feature at a time gets re-implemented here; the facade decides who
// serves each request. CRITICAL: output must be byte-for-byte identical to
// legacy — proven by strangler-fig.test.ts — or the migration is not invisible.

import type { Sale } from './legacy-report.ts';

// Feature A: summary — MIGRATED. Pure, declarative, easy to test.
export function buildModernSummary(sales: Sale[]): string {
  const totalsByRegion = new Map<string, number>();
  for (const sale of sales) {
    totalsByRegion.set(sale.region, (totalsByRegion.get(sale.region) ?? 0) + sale.amount);
  }

  const regionLines = [...totalsByRegion].map(([region, total]) => `${region}: ${total.toFixed(2)}`);
  const grandTotal = [...totalsByRegion.values()].reduce((sum, total) => sum + total, 0);

  return ['SALES SUMMARY', ...regionLines, `TOTAL: ${grandTotal.toFixed(2)}`].join('\n');
}

// Feature B: CSV export — NOT migrated yet. It does not exist here on purpose:
// in a strangler-fig migration the new module only contains what has been
// consciously moved, verified, and switched over.

// Example usage
console.log(
  buildModernSummary([
    { region: 'North', amount: 100 },
    { region: 'South', amount: 150 },
    { region: 'North', amount: 200 },
  ]),
);
