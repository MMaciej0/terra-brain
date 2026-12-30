import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import type { LightSchedule, LightState } from '@terra-brain/contracts';
import { filter } from 'rxjs';
import { BoardService } from '../../board/board.service.js';
import { LightService } from '../light.service.js';
import { LightScheduleService } from './light-schedule.service.js';
import { expectedState } from './expected-state.js';
import { scheduledCommand } from './scheduled-command.js';

type DecideState = (
  schedule: LightSchedule | null,
  now: Date,
) => LightState | null;

@Injectable()
export class LightSchedulerService implements OnModuleInit {
  private readonly logger = new Logger(LightSchedulerService.name);

  constructor(
    private readonly lightService: LightService,
    private readonly lightScheduleService: LightScheduleService,
    private readonly boardService: BoardService,
  ) {}

  // The relay starts off after the board restarts, so when it comes back
  // the lamp gets the state the schedule wants right now.
  onModuleInit() {
    this.boardService.status$
      .pipe(filter((status) => status === 'online'))
      .subscribe(() => {
        // Unlike @Cron, subscribe doesn't catch errors from an async call,
        // and an uncaught one (e.g. the database is down) stops the server.
        this.applySchedule(expectedState, 'Board online').catch(
          (error: unknown) => this.logger.error(error),
        );
      });
  }

  @Cron(CronExpression.EVERY_MINUTE)
  handleCron() {
    return this.applySchedule(scheduledCommand, 'Scheduled');
  }

  private async applySchedule(decide: DecideState, reason: string) {
    const schedule = await this.lightScheduleService.get();
    const state = decide(schedule, new Date());

    if (!state) {
      return;
    }

    this.lightService.sendCommand(state);
    this.logger.log(`${reason}: light ${state}`);
  }
}
