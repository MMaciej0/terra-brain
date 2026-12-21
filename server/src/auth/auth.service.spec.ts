import { Test, TestingModule } from '@nestjs/testing';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import type { Mocked } from 'vitest';
import { UsersService } from '../users/users.service.js';
import type { User } from '../users/users.table.js';
import { InvalidCredentialsError } from './auth.errors.js';
import { AuthService } from './auth.service.js';

const user: User = {
  id: 7,
  email: 'gecko@example.com',
  name: null,
  password_hash: 'stored-hash',
  created_at: new Date('2026-12-21T09:00:00Z'),
  updated_at: new Date('2026-12-21T09:00:00Z'),
};

const body = { email: user.email, password: 'twelve chars' };

describe('AuthService', () => {
  let service: AuthService;
  let usersService: Mocked<Pick<UsersService, 'findBy'>>;
  let passwordHasher: Mocked<Pick<PasswordHasher, 'verify'>>;
  let signInService: Mocked<Pick<SignInService, 'signIn' | 'signOut'>>;

  beforeEach(async () => {
    usersService = { findBy: vi.fn() };
    passwordHasher = { verify: vi.fn() };
    signInService = { signIn: vi.fn(), signOut: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: PasswordHasher, useValue: passwordHasher },
        { provide: SignInService, useValue: signInService },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  describe('signIn', () => {
    it('looks the user up by email', async () => {
      usersService.findBy.mockResolvedValue(user);
      passwordHasher.verify.mockResolvedValue(true);

      await service.signIn(body);

      expect(usersService.findBy).toHaveBeenCalledWith('email', body.email);
    });

    it('signs in with the user id as a string when the password matches', async () => {
      usersService.findBy.mockResolvedValue(user);
      passwordHasher.verify.mockResolvedValue(true);

      await service.signIn(body);

      expect(passwordHasher.verify).toHaveBeenCalledWith(
        body.password,
        user.password_hash,
      );
      expect(signInService.signIn).toHaveBeenCalledWith('7');
    });

    it('rejects a wrong password without signing in', async () => {
      usersService.findBy.mockResolvedValue(user);
      passwordHasher.verify.mockResolvedValue(false);

      await expect(service.signIn(body)).rejects.toThrow(
        InvalidCredentialsError,
      );
      expect(signInService.signIn).not.toHaveBeenCalled();
    });

    it('still checks a password for an unknown email, so it takes as long as a wrong one', async () => {
      usersService.findBy.mockResolvedValue(null);
      passwordHasher.verify.mockResolvedValue(false);

      await expect(service.signIn(body)).rejects.toThrow(
        InvalidCredentialsError,
      );
      expect(passwordHasher.verify).toHaveBeenCalledWith(
        body.password,
        undefined,
      );
      expect(signInService.signIn).not.toHaveBeenCalled();
    });
  });

  describe('signOut', () => {
    it('ends the current session', async () => {
      await service.signOut();

      expect(signInService.signOut).toHaveBeenCalledTimes(1);
    });
  });
});
