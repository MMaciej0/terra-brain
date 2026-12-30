import { Injectable } from '@nestjs/common';
import type { LightSchedule } from '@terra-brain/contracts';
import { LightScheduleRepository } from './light-schedule.repository.js';

@Injectable()
export class LightScheduleService {
  constructor(private readonly repository: LightScheduleRepository) {}

  /** null until the schedule is saved for the first time. */
  get(): Promise<LightSchedule | null> {
    return this.repository.find();
  }

  save(schedule: LightSchedule): Promise<LightSchedule> {
    return this.repository.upsert(schedule);
  }
}
