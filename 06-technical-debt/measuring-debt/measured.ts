// ✅ Measured and decomposed: the same pricing rules, split so that
// every function is trivially simple (cyclomatic complexity 2-3 each).
// Total behavior is identical — only the SHAPE changed.
// Each helper can be read in five seconds and tested in isolation.

import type { ShippingRequest } from './code-smell.ts';

// complexity 3: one job — the base rate table for international parcels
function internationalBase(weightKg: number): number {
  if (weightKg > 20) return 25 + 40;
  if (weightKg > 5) return 25 + 15;
  return 25;
}

// complexity 2: one job — the base rate table for domestic parcels
function domesticBase(weightKg: number): number {
  return weightKg > 20 ? 8 + 12 : 8;
}

// complexity 2: route to the right table
function baseCost(req: ShippingRequest): number {
  return req.destination === 'international'
    ? internationalBase(req.weightKg)
    : domesticBase(req.weightKg);
}

// complexity 3: one job — the express multiplier
function expressMultiplier(req: ShippingRequest): number {
  if (!req.express) return 1;
  return req.destination === 'international' ? 2 : 1.5;
}

// complexity 1: one job — the loyalty multiplier, as DATA instead of branches
const TIER_MULTIPLIER: Record<ShippingRequest['memberTier'], number> = {
  none: 1,
  silver: 0.9,
  gold: 0.8,
};

// complexity 2: one job — the fragile surcharge
function fragileSurcharge(req: ShippingRequest): number {
  return req.fragile && req.weightKg > 10 ? 6 : 0;
}

// complexity 1: the orchestrator is now a straight line — zero branches
export function shippingCost(req: ShippingRequest): number {
  const cost =
    baseCost(req) * expressMultiplier(req) * TIER_MULTIPLIER[req.memberTier] +
    fragileSurcharge(req);
  return Math.round(cost * 100) / 100;
}

// Example usage — same inputs, same outputs as the complexity-10 version
console.log(
  shippingCost({ destination: 'international', weightKg: 22, express: true, memberTier: 'gold', fragile: true }),
);
console.log(
  shippingCost({ destination: 'domestic', weightKg: 3, express: false, memberTier: 'none', fragile: false }),
);
