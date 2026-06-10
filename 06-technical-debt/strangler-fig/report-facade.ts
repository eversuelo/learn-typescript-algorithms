// 🌳 The Strangler Fig facade — the ONLY door consumers are allowed to use.
// Behind it, a per-feature routing table decides whether legacy or modern
// code serves each call. Mid-migration snapshot: feature A (summary) is
// migrated, feature B (csv) still runs on the legacy engine.
// Consumers cannot tell, and that is the entire point.

import { LegacyReportEngine, type Sale } from './legacy-report.ts';
import { buildModernSummary } from './modern-report.ts';

export type { Sale };

// The contract consumers depend on — implementations come and go behind it.
export interface ReportService {
  summary(sales: Sale[]): string;
  csv(sales: Sale[]): string;
}

export type ReportFeature = 'summary' | 'csv';
export type Implementation = 'legacy' | 'modern';

// The routing table IS the migration status. Flip one entry to migrate a
// feature; flip it back to roll back. No consumer ever changes.
export const DEFAULT_ROUTES: Record<ReportFeature, Implementation> = {
  summary: 'modern', // ✅ migrated 2026-05 — legacy path kept for rollback
  csv: 'legacy', //     ⏳ next on the list
};

export class ReportFacade implements ReportService {
  private readonly legacyEngine = new LegacyReportEngine();

  constructor(private readonly routes: Record<ReportFeature, Implementation> = DEFAULT_ROUTES) {}

  summary(sales: Sale[]): string {
    if (this.routes.summary === 'modern') {
      return buildModernSummary(sales);
    }
    return this.legacyEngine.buildSummary(sales);
  }

  csv(sales: Sale[]): string {
    // No modern implementation exists yet — every route leads to legacy.
    // When buildModernCsv() lands and is verified, this becomes a routed
    // branch like summary(); one release later, the legacy branch dies.
    return this.legacyEngine.buildCsv(sales);
  }
}

// Example usage — the consumer's code never reveals which engine ran.
const reports: ReportService = new ReportFacade();
const sales: Sale[] = [
  { region: 'North', amount: 100 },
  { region: 'South', amount: 150 },
  { region: 'North', amount: 200 },
];
console.log(reports.summary(sales)); // served by MODERN (routed)
console.log(reports.csv(sales)); //     served by LEGACY (not yet migrated)
