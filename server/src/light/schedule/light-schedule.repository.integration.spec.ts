import type { LightSchedule } from '@terra-brain/contracts';
import { useTestDatabase } from '../../../test/integration/test-database.js';
import { LightScheduleRepository } from './light-schedule.repository.js';
import { lightSchedule } from './light-schedule.table.js';

describe('LightScheduleRepository', () => {
  const db = useTestDatabase();
  const repository = new LightScheduleRepository(db);

  const schedule: LightSchedule = {
    enabled: true,
    off_at: '23:30',
    on_at: '08:00',
    time_zone: 'Europe/Warsaw',
  };

  describe('find', () => {
    it('returns null before the first save', async () => {
      expect(await repository.find()).toBeNull();
    });

    it('returns the saved schedule', async () => {
      await repository.upsert(schedule);

      expect(await repository.find()).toEqual(schedule);
    });
  });

  describe('upsert', () => {
    it('creates the row and returns only the schedule fields', async () => {
      expect(await repository.upsert(schedule)).toEqual(schedule);
    });

    it('updates the same row on the next save', async () => {
      await repository.upsert(schedule);
      const changed = { ...schedule, enabled: false, off_at: '22:15' };

      expect(await repository.upsert(changed)).toEqual(changed);

      const rows = await db.select().from(lightSchedule);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ id: 1, ...changed });
    });

    it('sets updated_at on the next save', async () => {
      const longAgo = new Date('2026-01-01T00:00:00Z');
      await repository.upsert(schedule);
      await db.update(lightSchedule).set({ updated_at: longAgo });

      await repository.upsert({ ...schedule, on_at: '07:30' });

      const [row] = await db.select().from(lightSchedule);
      expect(row.updated_at.getTime()).toBeGreaterThan(longAgo.getTime());
    });
  });
});
