import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, lt, lte } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  sessions,
  type NewSessionRow,
  type SessionRow,
} from './sessions.table.js';

const toRecord = (row: SessionRow): SessionRecord => ({
  id: row.id,
  userId: String(row.user_id),
  createdAt: row.created_at,
  expiresAt: row.expires_at,
  lastActiveAt: row.last_active_at,
});

const toRow = (record: SessionRecord): NewSessionRow => ({
  id: record.id,
  user_id: Number(record.userId),
  created_at: record.createdAt,
  expires_at: record.expiresAt,
  last_active_at: record.lastActiveAt,
});

@Injectable()
export class DrizzleSessionStore implements SessionStore {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({
      sessions: this,
    });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id));
    return row && toRecord(row);
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.db.insert(sessions).values(toRow(record));
    await this.db
      .delete(sessions)
      .where(lte(sessions.expires_at, record.createdAt));
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.db
      .update(sessions)
      .set({ last_active_at: lastActiveAt })
      .where(
        and(eq(sessions.id, id), lt(sessions.last_active_at, lastActiveAt)),
      );
  }

  async deleteSession(id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(sessions)
      .where(eq(sessions.id, id))
      .returning({ id: sessions.id });
    return deleted.length > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.user_id, Number(userId)));
    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.user_id, Number(userId)));
  }
}
