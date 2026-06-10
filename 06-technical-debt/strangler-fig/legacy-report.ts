// ❌ Legacy: the old report engine. Clunky string-building, manual loops,
// mutable accumulator objects — but it WORKS, and dozens of callers rely on
// its exact output format. We will strangle it feature by feature, not
// rewrite it big-bang.

export interface Sale {
  region: string;
  amount: number;
}

export class LegacyReportEngine {
  // Feature A: plain-text summary grouped by region.
  // (Already re-implemented in modern-report.ts — the facade routes there.)
  buildSummary(sales: Sale[]): string {
    let out = '';
    out = out + 'SALES SUMMARY' + '\n';
    const totals: { [key: string]: number } = {};
    const order: string[] = [];
    for (let i = 0; i < sales.length; i++) {
      const s = sales[i]!;
      if (totals[s.region] === undefined) {
        totals[s.region] = 0;
        order.push(s.region);
      }
      totals[s.region] = totals[s.region]! + s.amount;
    }
    let grand = 0;
    for (let j = 0; j < order.length; j++) {
      const r = order[j]!;
      out = out + r + ': ' + totals[r]!.toFixed(2) + '\n';
      grand = grand + totals[r]!;
    }
    out = out + 'TOTAL: ' + grand.toFixed(2);
    return out;
  }

  // Feature B: CSV export. NOT migrated yet — the facade still routes here.
  buildCsv(sales: Sale[]): string {
    let csv = 'region,amount';
    for (let i = 0; i < sales.length; i++) {
      const s = sales[i]!;
      csv = csv + '\n' + s.region + ',' + s.amount.toFixed(2);
    }
    return csv;
  }
}

// Example usage
const legacyEngine = new LegacyReportEngine();
const demoSales: Sale[] = [
  { region: 'North', amount: 100 },
  { region: 'South', amount: 150 },
  { region: 'North', amount: 200 },
];
console.log(legacyEngine.buildSummary(demoSales));
console.log(legacyEngine.buildCsv(demoSales));
