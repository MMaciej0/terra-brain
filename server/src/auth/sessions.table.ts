import { pgTable, text, integer, index } from 'drizzle-orm/pg-core';
import { users } from '../users/users.table.js';
import { timestamptz } from '../database/table-helpers.js';

export const sessions = pgTable(
  'sessions',
  {
    id: text().primaryKey(),
    user_id: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    created_at: timestamptz().notNull(),
    expires_at: timestamptz().notNull(),
    last_active_at: timestamptz().notNull(),
  },
  (table) => [
    index('sessions_user_id_idx').on(table.user_id),
    index('sessions_expires_at_idx').on(table.expires_at),
  ],
);

export type SessionRow = typeof sessions.$inferSelect;
export type NewSessionRow = typeof sessions.$inferInsert;
