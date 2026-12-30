import { Module } from '@nestjs/common';
import { LightScheduleController } from './light-schedule.controller.js';
import { LightScheduleRepository } from './light-schedule.repository.js';
import { LightScheduleService } from './light-schedule.service.js';
import { LightSchedulerService } from './light-scheduler.service.js';
import { BoardModule } from '../../board/board.module.js';
import { LightModule } from '../light.module.js';

@Module({
  imports: [LightModule, BoardModule],
  providers: [
    LightScheduleRepository,
    LightScheduleService,
    LightSchedulerService,
  ],
  controllers: [LightScheduleController],
  exports: [LightScheduleService],
})
export class LightScheduleModule {}
