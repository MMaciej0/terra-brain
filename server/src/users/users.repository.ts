import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq, getTableColumns } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  users,
  type NewUser,
  type PublicUser,
  type User,
} from './users.table.js';

const { password_hash: _password_hash, ...publicColumns } =
  getTableColumns(users);

@Injectable()
export class UsersRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async insert(user: NewUser): Promise<PublicUser | null> {
    const [newUser] = await this.db
      .insert(users)
      .values(user)
      .onConflictDoNothing({ target: users.email })
      .returning(publicColumns);

    return newUser ?? null;
  }

  async findBy<K extends 'id' | 'email'>(
    key: K,
    value: User[K],
  ): Promise<User | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users[key], value));

    return user ?? null;
  }
}
