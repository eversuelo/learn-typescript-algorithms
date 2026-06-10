import { describe, it, expect, vi, afterEach } from 'vitest';
import { Human, Robot, makeWork, makeEat } from './interface-segregation.ts';

describe('ISP — interface-segregation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Human satisfies both Workable and Eatable', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const human = new Human();

    // Act
    makeWork(human);
    makeEat(human);

    // Assert
    expect(logSpy).toHaveBeenCalledWith('Human is working...');
    expect(logSpy).toHaveBeenCalledWith('Human is eating...');
  });

  it('Robot satisfies Workable without throwing', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const robot = new Robot();

    // Act & Assert
    expect(() => makeWork(robot)).not.toThrow();
    expect(logSpy).toHaveBeenCalledWith('Robot is working...');
  });

  it('Robot is never forced to implement eat — no stub method exists', () => {
    // Arrange
    const robot = new Robot();

    // Act
    const hasEat = 'eat' in robot;

    // Assert — segregated interfaces mean no empty/throwing eat() stub
    expect(hasEat).toBe(false);
  });
});
