import { Module } from '@nestjs/common';
import { LightScheduleController } from './light-schedule.controller.js';
import { LightScheduleRepository } from './light-schedule.repository.js';
import { LightScheduleService } from './light-schedule.service.js';

@Module({
  providers: [LightScheduleRepository, LightScheduleService],
  controllers: [LightScheduleController],
  exports: [LightScheduleService],
})
export class LightScheduleModule {}
