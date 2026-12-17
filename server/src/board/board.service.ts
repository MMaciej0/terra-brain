import { Injectable } from '@nestjs/common';
import type { BoardStatus } from './board.schemas.js';

@Injectable()
export class BoardService {
  /**
   * Last status from terra/status; 'unknown' until its first message after startup.
   * Other features' states (light, later pump) can be trusted only while this is 'online'.
   */
  private status: BoardStatus | 'unknown' = 'unknown';

  /** Remembers whether the board is online. */
  updateStatus(status: BoardStatus): void {
    this.status = status;
  }

  getStatus(): typeof this.status {
    return this.status;
  }
}
