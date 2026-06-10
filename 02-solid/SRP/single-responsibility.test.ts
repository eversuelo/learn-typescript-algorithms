import { describe, it, expect, vi, afterEach } from 'vitest';
import { UserValidator, UserRepository, UserService } from './single-responsibility.ts';

describe('SRP — single-responsibility', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('UserValidator accepts valid user data', () => {
    // Arrange
    const validator = new UserValidator();

    // Act
    const result = validator.isValid({ name: 'Alice', email: 'alice@example.com' });

    // Assert
    expect(result).toBe(true);
  });

  it('UserValidator rejects an empty name and a malformed email', () => {
    // Arrange
    const validator = new UserValidator();

    // Act
    const emptyName = validator.isValid({ name: '', email: 'alice@example.com' });
    const badEmail = validator.isValid({ name: 'Alice', email: 'not-an-email' });

    // Assert
    expect(emptyName).toBe(false);
    expect(badEmail).toBe(false);
  });

  it('UserRepository persists user data', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const repository = new UserRepository();
    const user = { name: 'Bob', email: 'bob@example.com' };

    // Act
    repository.save(user);

    // Assert
    expect(logSpy).toHaveBeenCalledWith('User persisted:', user);
  });

  it('UserService orchestrates: saves valid users and throws on invalid data', () => {
    // Arrange
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const service = new UserService();
    const validUser = { name: 'Carol', email: 'carol@example.com' };
    const invalidUser = { name: '', email: 'broken' };

    // Act
    service.createUser(validUser);
    const createInvalid = () => service.createUser(invalidUser);

    // Assert
    expect(logSpy).toHaveBeenCalledWith('User persisted:', validUser);
    expect(createInvalid).toThrowError('Invalid user data');
  });
});
