import { Test, TestingModule } from '@nestjs/testing';
import { Subject } from 'rxjs';
import type {
  ClimateReading,
  ReportedBoardStatus,
} from '@terra-brain/contracts';
import { ClimateService } from './climate.service.js';
import { BoardService } from '../board/board.service.js';

describe('ClimateService', () => {
  let service: ClimateService;
  let boardStatus$: Subject<ReportedBoardStatus>;

  const reading: ClimateReading = { temperature: 23.1, humidity: 50.8 };

  beforeEach(async () => {
    boardStatus$ = new Subject();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClimateService,
        { provide: BoardService, useValue: { status$: boardStatus$ } },
      ],
    }).compile();

    service = module.get<ClimateService>(ClimateService);
    // Nest calls this only when a real app starts, so the test calls it itself.
    service.onModuleInit();
  });

  describe('reading', () => {
    it('is null until the first reading', () => {
      expect(service.getReading()).toBeNull();
    });

    it('returns the last reading received', () => {
      service.updateReading({ temperature: 22.0, humidity: 49.0 });
      service.updateReading(reading);

      expect(service.getReading()).toEqual(reading);
    });
  });

  describe('board status', () => {
    it.each<ReportedBoardStatus>(['offline', 'unknown'])(
      'forgets the reading when the board is %s',
      (status) => {
        service.updateReading(reading);

        boardStatus$.next(status);

        expect(service.getReading()).toBeNull();
      },
    );

    it('keeps the reading when the board is online', () => {
      service.updateReading(reading);

      boardStatus$.next('online');

      expect(service.getReading()).toEqual(reading);
    });
  });

  describe('reading$', () => {
    it('emits every reading, also one equal to the last', () => {
      const received: (ClimateReading | null)[] = [];
      service.reading$.subscribe((r) => received.push(r));

      service.updateReading(reading);
      service.updateReading({ ...reading });

      expect(received).toEqual([null, reading, reading]);
    });
  });
});
