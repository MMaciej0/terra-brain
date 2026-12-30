import { Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type {
  LightSchedule,
  ReportedBoardStatus,
} from '@terra-brain/contracts';
import { Subject } from 'rxjs';
import type { Mocked } from 'vitest';
import { BoardService } from '../../board/board.service.js';
import { LightService } from '../light.service.js';
import { LightScheduleService } from './light-schedule.service.js';
import { LightSchedulerService } from './light-scheduler.service.js';

describe('LightSchedulerService', () => {
  let scheduler: LightSchedulerService;
  let lightService: Mocked<Pick<LightService, 'sendCommand'>>;
  let lightScheduleService: Mocked<Pick<LightScheduleService, 'get'>>;
  let boardStatus: Subject<ReportedBoardStatus>;

  const schedule: LightSchedule = {
    enabled: true,
    off_at: '23:30',
    on_at: '08:00',
    time_zone: 'Europe/Warsaw',
  };

  beforeEach(async () => {
    lightService = { sendCommand: vi.fn() };
    lightScheduleService = { get: vi.fn().mockResolvedValue(schedule) };
    boardStatus = new Subject<ReportedBoardStatus>();

    const moduleRef = await Test.createTestingModule({
      providers: [
        LightSchedulerService,
        { provide: LightService, useValue: lightService },
        { provide: LightScheduleService, useValue: lightScheduleService },
        { provide: BoardService, useValue: { status$: boardStatus } },
      ],
    }).compile();

    scheduler = moduleRef.get(LightSchedulerService);
    // Only the clock is fake, so promises and the board events run normally.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('every minute', () => {
    it('turns the light off at off_at', async () => {
      vi.setSystemTime(new Date('2026-12-31T22:30:00Z')); // 23:30 in Warsaw

      await scheduler.handleCron();

      expect(lightService.sendCommand).toHaveBeenCalledExactlyOnceWith('off');
    });

    it('turns the light on at on_at', async () => {
      vi.setSystemTime(new Date('2027-01-01T07:00:00Z')); // 08:00 in Warsaw

      await scheduler.handleCron();

      expect(lightService.sendCommand).toHaveBeenCalledExactlyOnceWith('on');
    });

    it('sends nothing at other times', async () => {
      vi.setSystemTime(new Date('2026-12-31T22:31:00Z'));

      await scheduler.handleCron();

      expect(lightService.sendCommand).not.toHaveBeenCalled();
    });

    it('sends nothing when there is no schedule', async () => {
      lightScheduleService.get.mockResolvedValue(null);
      vi.setSystemTime(new Date('2026-12-31T22:30:00Z'));

      await scheduler.handleCron();

      expect(lightService.sendCommand).not.toHaveBeenCalled();
    });
  });

  describe('when the board comes online', () => {
    beforeEach(() => {
      scheduler.onModuleInit();
    });

    it('turns the light on during the day', async () => {
      vi.setSystemTime(new Date('2026-12-31T13:00:00Z')); // 14:00 in Warsaw

      boardStatus.next('online');

      await vi.waitFor(() =>
        expect(lightService.sendCommand).toHaveBeenCalledExactlyOnceWith('on'),
      );
    });

    it('turns the light off at night', async () => {
      vi.setSystemTime(new Date('2027-01-01T02:00:00Z')); // 03:00 in Warsaw

      boardStatus.next('online');

      await vi.waitFor(() =>
        expect(lightService.sendCommand).toHaveBeenCalledExactlyOnceWith('off'),
      );
    });

    it('does nothing when the board goes offline', async () => {
      boardStatus.next('offline');
      await settle();

      expect(lightScheduleService.get).not.toHaveBeenCalled();
      expect(lightService.sendCommand).not.toHaveBeenCalled();
    });

    it('sends nothing when there is no schedule', async () => {
      lightScheduleService.get.mockResolvedValue(null);

      boardStatus.next('online');
      await settle();

      expect(lightService.sendCommand).not.toHaveBeenCalled();
    });

    it('logs a database error instead of crashing', async () => {
      const error = new Error('database is down');
      lightScheduleService.get.mockRejectedValue(error);
      const logError = vi
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => {});

      boardStatus.next('online');

      await vi.waitFor(() => expect(logError).toHaveBeenCalledWith(error));
      expect(lightService.sendCommand).not.toHaveBeenCalled();
    });
  });
});

// Lets the async work started by a board event finish before checking
// that nothing happened.
const settle = () => new Promise((resolve) => setImmediate(resolve));
