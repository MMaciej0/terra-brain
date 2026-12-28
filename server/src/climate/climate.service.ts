import { Injectable, OnModuleInit } from '@nestjs/common';
import type {
  ClimateReading,
  ReportedBoardStatus,
} from '@terra-brain/contracts';
import { BehaviorSubject } from 'rxjs';
import { BoardService } from '../board/board.service.js';

@Injectable()
export class ClimateService implements OnModuleInit {
  /**
   * Latest reading from terra/climate/top; null until the first one after startup,
   * and again whenever the board isn't online, so the page never shows a stale value.
   */
  private readonly reading = new BehaviorSubject<ClimateReading | null>(null);
  readonly reading$ = this.reading.asObservable();

  constructor(private readonly boardService: BoardService) {}

  onModuleInit(): void {
    this.boardService.status$.subscribe((status) =>
      this.onBoardStatusChange(status),
    );
  }

  updateReading(reading: ClimateReading): void {
    this.reading.next(reading);
  }

  getReading(): ClimateReading | null {
    return this.reading.getValue();
  }

  /** The board sends a fresh reading within a second of coming back online. */
  onBoardStatusChange(status: ReportedBoardStatus): void {
    if (status !== 'online') {
      this.reading.next(null);
    }
  }
}
