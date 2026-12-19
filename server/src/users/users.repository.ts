import { Injectable } from '@nestjs/common';
import { users, type NewUser, type PublicUser } from './users.table.js';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { getTableColumns } from 'drizzle-orm';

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
}
