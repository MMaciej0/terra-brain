import { Test, TestingModule } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import type { Mocked } from 'vitest';
import { EmailTakenError } from './users.errors.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';
import type { PublicUser } from './users.table.js';

const valid = {
  email: 'gecko@example.com',
  name: 'Maciej',
  password: 'twelve chars',
};

const fixedDateString = '2026-12-19T13:09:00+01:00';

describe('UsersService', () => {
  let service: UsersService;
  let repository: Mocked<Pick<UsersRepository, 'insert'>>;
  let passwordHasher: PasswordHasher;

  beforeEach(async () => {
    repository = { insert: vi.fn() };
    passwordHasher = new PasswordHasher({ logN: 10 });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: repository },
        { provide: PasswordHasher, useValue: passwordHasher },
      ],
    }).compile();

    service = module.get(UsersService);
  });

  describe('create', () => {
    const newUser: PublicUser = {
      id: 1,
      email: valid.email,
      name: valid.name,
      created_at: new Date(fixedDateString),
      updated_at: new Date(fixedDateString),
    };

    it('stores a hash of the password, never the password itself', async () => {
      repository.insert.mockResolvedValue(newUser);

      await service.create(valid);

      expect(repository.insert).toHaveBeenCalledTimes(1);
      const [inserted] = repository.insert.mock.calls[0];
      expect(inserted).not.toHaveProperty('password');
      expect(inserted.password_hash).not.toBe(valid.password);
      expect(
        await passwordHasher.verify(valid.password, inserted.password_hash),
      ).toBe(true);
    });

    it('passes the email and name through unchanged', async () => {
      repository.insert.mockResolvedValue(newUser);

      await service.create(valid);

      expect(repository.insert).toHaveBeenCalledWith(
        expect.objectContaining({ email: valid.email, name: valid.name }),
      );
    });

    it('returns the user the repository inserted', async () => {
      repository.insert.mockResolvedValue(newUser);

      const result = await service.create(valid);

      expect(result).toEqual(newUser);
    });

    it('throws EmailTakenError when the repository inserted nothing', async () => {
      repository.insert.mockResolvedValue(null);

      await expect(service.create(valid)).rejects.toThrow(EmailTakenError);
    });
  });
});
