import {
  AuthenticationRegistry,
  type SessionRecord,
} from '@nestjs/authentication';
import type { Mock, Mocked } from 'vitest';
import { UsersService } from '../users/users.service.js';
import type { User } from '../users/users.table.js';
import { SessionAuth } from './session-auth.provider.js';

const user: User = {
  id: 7,
  email: 'gecko@example.com',
  name: 'Gecko',
  password_hash: 'stored-hash',
  created_at: new Date('2026-12-21T09:00:00Z'),
  updated_at: new Date('2026-12-21T09:00:00Z'),
};

const session: SessionRecord = {
  id: 'session-1',
  userId: '7',
  createdAt: new Date('2026-12-21T09:00:00Z'),
  expiresAt: new Date('2027-01-20T09:00:00Z'),
  lastActiveAt: new Date('2026-12-21T09:00:00Z'),
};

describe('SessionAuth', () => {
  let provider: SessionAuth;
  let usersService: Mocked<Pick<UsersService, 'findBy'>>;
  let registerProvider: Mock;

  beforeEach(() => {
    usersService = { findBy: vi.fn() };
    registerProvider = vi.fn();

    provider = new SessionAuth(
      usersService as unknown as UsersService,
      { registerProvider } as unknown as AuthenticationRegistry,
    );
  });

  it('registers itself with the authentication registry', () => {
    expect(registerProvider).toHaveBeenCalledWith(provider);
  });

  describe('validate', () => {
    it('looks the user up by the numeric id from the session', async () => {
      usersService.findBy.mockResolvedValue(user);

      await provider.validate(session);

      expect(usersService.findBy).toHaveBeenCalledWith('id', 7);
    });

    it('returns the user without the password hash', async () => {
      usersService.findBy.mockResolvedValue(user);

      const result = await provider.validate(session);

      expect(result).toEqual({
        id: 7,
        email: 'gecko@example.com',
        name: 'Gecko',
        created_at: user.created_at,
        updated_at: user.updated_at,
      });
      expect(result).not.toHaveProperty('password_hash');
    });

    it('returns null when the user no longer exists, which ends the session', async () => {
      usersService.findBy.mockResolvedValue(null);

      expect(await provider.validate(session)).toBeNull();
    });
  });
});
