import { Test, TestingModule } from '@nestjs/testing';
import { BoardService } from './board.service.js';

describe('BoardService', () => {
  let service: BoardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BoardService],
    }).compile();

    service = module.get<BoardService>(BoardService);
  });

  describe('status', () => {
    it('is unknown until the first status message', () => {
      expect(service.getStatus()).toBe('unknown');
    });

    it('returns the last status reported', () => {
      service.updateStatus('online');
      service.updateStatus('offline');

      expect(service.getStatus()).toBe('offline');
    });
  });
});
