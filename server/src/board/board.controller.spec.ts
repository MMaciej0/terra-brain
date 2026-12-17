import { Test, TestingModule } from '@nestjs/testing';
import { BoardController } from './board.controller.js';
import { BoardService } from './board.service.js';
import type { Mocked } from 'vitest';

describe('BoardController', () => {
  let controller: BoardController;
  let boardService: Mocked<Pick<BoardService, 'updateStatus'>>;

  beforeEach(async () => {
    boardService = {
      updateStatus: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BoardController],
      providers: [{ provide: BoardService, useValue: boardService }],
    }).compile();

    controller = module.get<BoardController>(BoardController);
  });

  describe('handleBoardStatus', () => {
    it('passes a valid status message to the service', () => {
      controller.handleBoardStatus({ state: 'offline' });

      expect(boardService.updateStatus).toHaveBeenCalledWith('offline');
      expect(boardService.updateStatus).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['an unknown status', { state: 'sleeping' }],
      ['a light state', { state: 'on' }],
      ['a missing state', {}],
      ['plain text', 'online'],
    ])('ignores %s', (_name, data) => {
      controller.handleBoardStatus(data);

      expect(boardService.updateStatus).not.toHaveBeenCalled();
    });
  });
});
