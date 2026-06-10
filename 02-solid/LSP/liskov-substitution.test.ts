import { describe, it, expect, vi, afterEach } from 'vitest';
import { Sparrow, Penguin, makeBirdFly, moveBird } from './liskov-substitution.ts';

describe('LSP — liskov-substitution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('a Sparrow can be passed to makeBirdFly as a FlyingBird', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const sparrow = new Sparrow();

    // Act
    makeBirdFly(sparrow);

    // Assert
    expect(logSpy).toHaveBeenCalledWith('Sparrow is flying!');
  });

  it('every Bird subtype is substitutable in moveBird without throwing', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const sparrow = new Sparrow();
    const penguin = new Penguin();

    // Act & Assert — no subtype breaks the Bird contract
    expect(() => moveBird(sparrow)).not.toThrow();
    expect(() => moveBird(penguin)).not.toThrow();
    expect(logSpy).toHaveBeenCalledWith('Sparrow is moving...');
    expect(logSpy).toHaveBeenCalledWith('Penguin is swimming!');
  });

  it('Penguin never pretends to fly — the type has no fly method', () => {
    // Arrange
    const penguin = new Penguin();

    // Act
    const hasFly = 'fly' in penguin;

    // Assert — the design (not a runtime exception) prevents a penguin from flying
    expect(hasFly).toBe(false);
  });
});
