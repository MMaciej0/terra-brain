import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { BoardService } from './board.service.js';
import { boardStatusMessageSchema } from '@terra-brain/contracts';

@Controller('board')
export class BoardController {
  private readonly logger = new Logger(BoardController.name);

  constructor(private readonly boardService: BoardService) {}

  @EventPattern<string>('terra/status')
  handleBoardStatus(@Payload() data: unknown) {
    const validated = boardStatusMessageSchema.safeParse(data);

    if (!validated.success) {
      this.logger.warn(`Ignored invalid board status: ${JSON.stringify(data)}`);
      return;
    }

    this.boardService.updateStatus(validated.data.state);
  }
}
