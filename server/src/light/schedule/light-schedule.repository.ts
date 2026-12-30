import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { LightSchedule } from '@terra-brain/contracts';
import { lightSchedule } from './light-schedule.table.js';
import { eq } from 'drizzle-orm';

// The table holds a single row for now (see light-schedule.table.ts).
const ROW_ID = 1;

const scheduleColumns = {
  enabled: lightSchedule.enabled,
  off_at: lightSchedule.off_at,
  on_at: lightSchedule.on_at,
  time_zone: lightSchedule.time_zone,
};

@Injectable()
export class LightScheduleRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async find(): Promise<LightSchedule | null> {
    const [schedule] = await this.db
      .select(scheduleColumns)
      .from(lightSchedule)
      .where(eq(lightSchedule.id, ROW_ID));

    return schedule ?? null;
  }

  async upsert(schedule: LightSchedule): Promise<LightSchedule> {
    const [newSchedule] = await this.db
      .insert(lightSchedule)
      .values({ id: ROW_ID, ...schedule })
      .onConflictDoUpdate({ target: lightSchedule.id, set: schedule })
      .returning(scheduleColumns);

    return newSchedule;
  }
}
