import { Test } from '@nestjs/testing';
import type { LightSchedule } from '@terra-brain/contracts';
import type { Mocked } from 'vitest';
import { LightScheduleController } from './light-schedule.controller.js';
import { LightScheduleService } from './light-schedule.service.js';

describe('LightScheduleController', () => {
  let controller: LightScheduleController;
  let service: Mocked<Pick<LightScheduleService, 'get' | 'save'>>;

  const schedule: LightSchedule = {
    enabled: true,
    off_at: '23:30',
    on_at: '08:00',
    time_zone: 'Europe/Warsaw',
  };

  beforeEach(async () => {
    service = { get: vi.fn(), save: vi.fn() };

    const module = await Test.createTestingModule({
      controllers: [LightScheduleController],
      providers: [{ provide: LightScheduleService, useValue: service }],
    }).compile();

    controller = module.get(LightScheduleController);
  });

  describe('get', () => {
    // A bare null would reach the client as an empty body, not as JSON null.
    it('wraps a missing schedule as { schedule: null }', async () => {
      service.get.mockResolvedValue(null);

      expect(await controller.get()).toEqual({ schedule: null });
    });

    it('wraps a saved schedule', async () => {
      service.get.mockResolvedValue(schedule);

      expect(await controller.get()).toEqual({ schedule });
    });
  });

  describe('save', () => {
    it('saves the schedule and returns it', async () => {
      service.save.mockResolvedValue(schedule);

      expect(await controller.save(schedule)).toEqual(schedule);
      expect(service.save).toHaveBeenCalledWith(schedule);
    });
  });
});
