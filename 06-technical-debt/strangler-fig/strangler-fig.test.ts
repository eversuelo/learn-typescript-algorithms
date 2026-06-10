// The strangler-fig safety net. Three guarantees:
//   1. The facade gives correct results for every feature.
//   2. Legacy and modern agree byte-for-byte on migrated features
//      (otherwise the migration is NOT invisible and must not ship).
//   3. Routing is swappable: flipping a route changes nothing observable.

import { describe, it, expect } from 'vitest';
import { LegacyReportEngine } from './legacy-report.ts';
import { buildModernSummary } from './modern-report.ts';
import { ReportFacade, type ReportService, type Sale } from './report-facade.ts';

const sales: Sale[] = [
  { region: 'North', amount: 100 },
  { region: 'South', amount: 150 },
  { region: 'North', amount: 200.5 },
];

const EXPECTED_SUMMARY = 'SALES SUMMARY\nNorth: 300.50\nSouth: 150.00\nTOTAL: 450.50';
const EXPECTED_CSV = 'region,amount\nNorth,100.00\nSouth,150.00\nNorth,200.50';

describe('ReportFacade — the only door consumers use', () => {
  // Consumers depend on the INTERFACE; they never know who served them.
  const reports: ReportService = new ReportFacade();

  it('serves a correct summary (routed to MODERN, invisibly)', () => {
    expect(reports.summary(sales)).toBe(EXPECTED_SUMMARY);
  });

  it('serves a correct CSV (still LEGACY, invisibly)', () => {
    expect(reports.csv(sales)).toBe(EXPECTED_CSV);
  });

  it('handles the empty edge case through both paths', () => {
    expect(reports.summary([])).toBe('SALES SUMMARY\nTOTAL: 0.00');
    expect(reports.csv([])).toBe('region,amount');
  });
});

describe('migration invariant — legacy and modern must be indistinguishable', () => {
  it('modern summary matches legacy summary byte-for-byte', () => {
    const legacy = new LegacyReportEngine();
    expect(buildModernSummary(sales)).toBe(legacy.buildSummary(sales));
    expect(buildModernSummary([])).toBe(legacy.buildSummary([]));
    expect(buildModernSummary([{ region: 'West', amount: 0.1 }])).toBe(
      legacy.buildSummary([{ region: 'West', amount: 0.1 }]),
    );
  });

  it('flipping the route is observable by NOBODY (instant rollback works)', () => {
    const routedToModern = new ReportFacade({ summary: 'modern', csv: 'legacy' });
    const rolledBack = new ReportFacade({ summary: 'legacy', csv: 'legacy' });
    expect(routedToModern.summary(sales)).toBe(rolledBack.summary(sales));
  });
});
