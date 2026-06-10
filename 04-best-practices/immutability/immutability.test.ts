// Proof by test: the smell MUTATES its input, the best practice does not.
import { describe, expect, it } from 'vitest';
import { applyDiscountSmell, topThreeScoresSmell } from './code-smell.ts';
import { applyDiscount, topThreeScores, type Invoice } from './immutability.ts';

describe('❌ code smell: functions mutate their inputs', () => {
  it('topThreeScoresSmell reorders the caller array (aliasing bug)', () => {
    // Arrange
    const scores = [72, 95, 88, 61, 99];

    // Act
    const top = topThreeScoresSmell(scores);

    // Assert — the report is right, but the input got trashed
    expect(top).toEqual([99, 95, 88]);
    expect(scores).not.toEqual([72, 95, 88, 61, 99]); // mutated!
    expect(scores).toEqual([99, 95, 88, 72, 61]);
  });

  it('applyDiscountSmell edits the very invoice the caller still holds', () => {
    // Arrange
    const invoice: Invoice = { id: 'INV-1', customer: 'Acme', total: 200 };

    // Act
    const discounted = applyDiscountSmell(invoice, 10);

    // Assert — "original" and result are the SAME object
    expect(discounted).toBe(invoice);
    expect(invoice.total).toBe(180); // original lost forever
  });
});

describe('✅ best practice: pure updates leave inputs untouched', () => {
  it('topThreeScores sorts a copy and preserves the input order', () => {
    // Arrange
    const scores = [72, 95, 88, 61, 99];

    // Act
    const top = topThreeScores(scores);

    // Assert
    expect(top).toEqual([99, 95, 88]);
    expect(scores).toEqual([72, 95, 88, 61, 99]); // ✅ untouched
  });

  it('applyDiscount returns a NEW invoice and keeps the original intact', () => {
    // Arrange
    const invoice: Invoice = { id: 'INV-1', customer: 'Acme', total: 200 };

    // Act
    const discounted = applyDiscount(invoice, 10);

    // Assert
    expect(discounted).not.toBe(invoice); // different object
    expect(discounted.total).toBe(180);
    expect(invoice.total).toBe(200); // ✅ original preserved
  });
});
