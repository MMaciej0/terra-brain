import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository } from './users.repository.js';
import { EmailTakenError } from './users.errors.js';
import type { CreateUser } from './users.schemas.js';
import type { PublicUser, User } from './users.table.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async create(input: CreateUser): Promise<PublicUser> {
    const { password, ...user } = input;
    const newUser = await this.usersRepository.insert({
      ...user,
      password_hash: await this.passwordHasher.hash(password),
    });

    if (!newUser) {
      throw new EmailTakenError(input.email);
    }

    return newUser;
  }

  async findBy<K extends 'id' | 'email'>(
    key: K,
    value: User[K],
  ): Promise<User | null> {
    return this.usersRepository.findBy(key, value);
  }
}
