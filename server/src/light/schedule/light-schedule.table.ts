import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  boolean,
  check,
  integer,
  pgTable,
  text,
} from 'drizzle-orm/pg-core';
import { timestamptz } from '../../database/table-helpers.js';

// A time like '23:30' (24-hour clock), as a clock in time_zone shows it.
const timeOfDay = (column: AnyPgColumn) =>
  sql`${column} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`;

// Only one row, because there is only one terrarium for now.
// TODO: when there are more terrariums, replace id with a unique terrarium_id.
export const lightSchedule = pgTable(
  'light_schedule',
  {
    id: integer().primaryKey().default(1),
    enabled: boolean().notNull(),
    off_at: text().notNull(),
    on_at: text().notNull(),
    // A zone name like 'Europe/Warsaw', not an offset like '+01:00': only the name
    // knows when the clocks change for summer time.
    time_zone: text().notNull().default('Europe/Warsaw'),
    updated_at: timestamptz()
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check('light_schedule_single_row', sql`${t.id} = 1`),
    check('light_schedule_off_at_format', timeOfDay(t.off_at)),
    check('light_schedule_on_at_format', timeOfDay(t.on_at)),
    check('light_schedule_times_differ', sql`${t.off_at} <> ${t.on_at}`),
  ],
);

export type LightSchedule = typeof lightSchedule.$inferSelect;
export type NewLightSchedule = typeof lightSchedule.$inferInsert;
