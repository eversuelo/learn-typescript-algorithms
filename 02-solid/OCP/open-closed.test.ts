import { describe, it, expect } from 'vitest';
import {
  RegularDiscount,
  PremiumDiscount,
  VipDiscount,
  SuperVipDiscount,
  DiscountService,
  type DiscountStrategy,
} from './open-closed.ts';

describe('OCP — open-closed', () => {
  it('each strategy returns its own discount', () => {
    // Arrange
    const regular = new RegularDiscount();
    const premium = new PremiumDiscount();
    const vip = new VipDiscount();
    const superVip = new SuperVipDiscount();

    // Act & Assert
    expect(regular.getDiscount()).toBe(5);
    expect(premium.getDiscount()).toBe(15);
    expect(vip.getDiscount()).toBe(30);
    expect(superVip.getDiscount()).toBe(50);
  });

  it('DiscountService delegates to whichever strategy it receives', () => {
    // Arrange
    const regularService = new DiscountService(new RegularDiscount());
    const vipService = new DiscountService(new VipDiscount());

    // Act
    const regularDiscount = regularService.getDiscount();
    const vipDiscount = vipService.getDiscount();

    // Assert
    expect(regularDiscount).toBe(5);
    expect(vipDiscount).toBe(30);
  });

  it('is extensible: a brand-new strategy works without modifying DiscountService', () => {
    // Arrange — extend by creating a new class only
    class BlackFridayDiscount implements DiscountStrategy {
      getDiscount(): number {
        return 70;
      }
    }
    const service = new DiscountService(new BlackFridayDiscount());

    // Act
    const discount = service.getDiscount();

    // Assert
    expect(discount).toBe(70);
  });
});
