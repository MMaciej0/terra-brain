import { Body, Controller, Get, Put } from '@nestjs/common';
import {
  type LightSchedule,
  type LightScheduleResponse,
  lightScheduleSchema,
} from '@terra-brain/contracts';
import { LightScheduleService } from './light-schedule.service.js';

@Controller('light/schedule')
export class LightScheduleController {
  constructor(private readonly lightScheduleService: LightScheduleService) {}

  @Get()
  async get(): Promise<LightScheduleResponse> {
    return { schedule: await this.lightScheduleService.get() };
  }

  @Put()
  save(
    @Body({ schema: lightScheduleSchema }) schedule: LightSchedule,
  ): Promise<LightSchedule> {
    return this.lightScheduleService.save(schedule);
  }
}
