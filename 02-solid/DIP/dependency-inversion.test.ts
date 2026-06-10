import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  MySQLDatabase,
  InMemoryDatabase,
  UserService,
  type Database,
} from './dependency-inversion.ts';

describe('DIP — dependency-inversion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('UserService depends on the abstraction — a mock Database can be injected', () => {
    // Arrange
    const mockDb: Database = { save: vi.fn() };
    const service = new UserService(mockDb);

    // Act
    service.createUser('Alice');

    // Assert
    expect(mockDb.save).toHaveBeenCalledTimes(1);
    expect(mockDb.save).toHaveBeenCalledWith({ name: 'Alice' });
  });

  it('UserService works with the MySQL implementation', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const service = new UserService(new MySQLDatabase());

    // Act
    service.createUser('Bob');

    // Assert
    expect(logSpy).toHaveBeenCalledWith('Saving to MySQL:', { name: 'Bob' });
  });

  it('swapping to the in-memory implementation requires zero changes to UserService', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const service = new UserService(new InMemoryDatabase());

    // Act
    service.createUser('Carol');
    service.createUser('Dave');

    // Assert — the in-memory db accumulates records
    expect(logSpy).toHaveBeenCalledWith('Saving to memory:', { name: 'Carol' }, '| Total records:', 1);
    expect(logSpy).toHaveBeenCalledWith('Saving to memory:', { name: 'Dave' }, '| Total records:', 2);
  });
});
