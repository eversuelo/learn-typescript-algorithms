// Tests that show the real payoff of guards over assertions:
// invalid data is REJECTED at the boundary instead of leaking through
// with a type that lies (compare with parseOrder in code-smell.ts,
// which happily "parses" garbage).

import { describe, expect, it } from 'vitest';
import {
  assertIsOrder,
  describeEvent,
  describeInput,
  isOrder,
  parseOrder,
} from './narrowing-and-guards.ts';

describe('isOrder (type predicate)', () => {
  it('accepts a valid order', () => {
    expect(isOrder({ id: 'A-1', total: 100, status: 'paid' })).toBe(true);
  });

  it('rejects shapes an `as Order` assertion would let through', () => {
    expect(isOrder({ oops: true })).toBe(false); // the code-smell parsed this!
    expect(isOrder({ id: 'A-1', total: '100', status: 'paid' })).toBe(false);
    expect(isOrder({ id: 'A-1', total: 100, status: 'shiped' })).toBe(false);
    expect(isOrder(null)).toBe(false);
    expect(isOrder('{"id":"A-1"}')).toBe(false);
  });
});

describe('parseOrder (assertion function at the boundary)', () => {
  it('parses valid JSON into a typed Order', () => {
    const order = parseOrder('{"id":"A-1","total":100,"status":"paid"}');
    expect(order.total).toBe(100); // safe: really a number
  });

  it('fails LOUDLY on garbage instead of returning a lying type', () => {
    expect(() => parseOrder('{"oops":true}')).toThrow(/Not a valid Order/);
    expect(() => assertIsOrder(42)).toThrow(/Not a valid Order/);
  });
});

describe('narrowing helpers', () => {
  it('narrows unknown input with typeof / instanceof / in', () => {
    expect(describeInput('hi')).toBe('a string of length 2');
    expect(describeInput(2)).toBe('the number 2.00');
    expect(describeInput(new Date(0))).toContain('1970-01-01');
    expect(describeInput({ id: 1 })).toBe('an object with an id');
  });

  it('handles every member of the discriminated union', () => {
    expect(describeEvent({ kind: 'authorized', amount: 50 })).toBe('Authorized 50');
    expect(describeEvent({ kind: 'captured', amount: 50, fee: 1.5 })).toBe(
      'Captured 50 (fee 1.5)',
    );
    expect(describeEvent({ kind: 'refunded', reason: 'damaged' })).toBe('Refunded: damaged');
  });
});
