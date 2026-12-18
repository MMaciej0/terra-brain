import { Test, TestingModule } from '@nestjs/testing';
import { BoardGateway } from './board.gateway.js';
import { BoardService } from './board.service.js';
import type { Mock, Mocked } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { Subject } from 'rxjs';
import type { ReportedBoardStatus } from './board.schemas.js';

describe('BoardGateway', () => {
  let gateway: BoardGateway;
  let clientEmit: Mock;
  let socket: Socket;
  let status$: Subject<ReportedBoardStatus>;
  let serverEmit: Mock;
  let server: Server;
  let boardService: Mocked<Pick<BoardService, 'getStatus' | 'status$'>>;

  beforeEach(async () => {
    clientEmit = vi.fn();
    serverEmit = vi.fn();
    // A real Socket has many fields; the gateway only calls emit.
    socket = { emit: clientEmit } as unknown as Socket;
    server = { emit: serverEmit } as unknown as Server;
    status$ = new Subject();
    boardService = { getStatus: vi.fn(), status$ };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BoardGateway,
        { provide: BoardService, useValue: boardService },
      ],
    }).compile();

    gateway = module.get<BoardGateway>(BoardGateway);
  });

  describe('handleConnection', () => {
    it('sends the current board status to a page that connects', () => {
      boardService.getStatus.mockReturnValue('online');

      gateway.handleConnection(socket);

      expect(clientEmit).toHaveBeenCalledWith('board', { state: 'online' });
      expect(clientEmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('afterInit', () => {
    it('sends nothing until the status changes', () => {
      gateway.afterInit(server);

      expect(serverEmit).not.toHaveBeenCalled();
    });

    it('broadcasts every board status change to all pages', () => {
      gateway.afterInit(server);

      status$.next('offline');

      expect(serverEmit).toHaveBeenCalledWith('board', { state: 'offline' });
      expect(serverEmit).toHaveBeenCalledTimes(1);
    });
  });
});
