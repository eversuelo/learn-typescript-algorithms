// ❌ Code Smell: a cyclomatic-complexity-10 function.
// Cyclomatic complexity = number of independent paths through the code.
// Count: 1 (the function itself) + one per branch point.
// Each decision point is numbered below — this function scores 10.

export interface ShippingRequest {
  destination: 'domestic' | 'international';
  weightKg: number;
  express: boolean;
  memberTier: 'none' | 'silver' | 'gold';
  fragile: boolean;
}

export function shippingCostSmell(req: ShippingRequest): number {
  let cost = 0;
  if (req.destination === 'international') {        // decision 1
    cost = 25;
    if (req.weightKg > 20) {                        // decision 2
      cost += 40;
    } else if (req.weightKg > 5) {                  // decision 3
      cost += 15;
    }
  } else {
    cost = 8;
    if (req.weightKg > 20) {                        // decision 4
      cost += 12;
    }
  }
  if (req.express) {                                // decision 5
    if (req.destination === 'international') {      // decision 6
      cost *= 2;
    } else {
      cost *= 1.5;
    }
  }
  if (req.memberTier === 'gold') {                  // decision 7
    cost *= 0.8;
  } else if (req.memberTier === 'silver') {         // decision 8
    cost *= 0.9;
  }
  if (req.fragile && req.weightKg > 10) {           // decision 9 (the && adds a path)
    cost += 6;
  }
  return Math.round(cost * 100) / 100;
  // Complexity: 1 + 9 decisions = 10.
  // To TEST every path you need ~10 test cases for ONE function.
  // To READ it you must hold 5 concerns in your head at once.
}

// Example usage
console.log(
  shippingCostSmell({ destination: 'international', weightKg: 22, express: true, memberTier: 'gold', fragile: true }),
);
console.log(
  shippingCostSmell({ destination: 'domestic', weightKg: 3, express: false, memberTier: 'none', fragile: false }),
);
