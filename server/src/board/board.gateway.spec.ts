import { Test, TestingModule } from '@nestjs/testing';
import { BoardGateway } from './board.gateway.js';
import { BoardService } from './board.service.js';
import type { Mock, Mocked } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { Subject } from 'rxjs';
import type { ReportedBoardStatus } from '@terra-brain/contracts';
import { SocketAuthService } from '../auth/socket-auth.service.js';

describe('BoardGateway', () => {
  let gateway: BoardGateway;
  let clientEmit: Mock;
  let socket: Socket;
  let status$: Subject<ReportedBoardStatus>;
  let serverEmit: Mock;
  let serverTo: Mock;
  let server: Server;
  let boardService: Mocked<Pick<BoardService, 'getStatus' | 'status$'>>;
  let socketAuth: Mocked<Pick<SocketAuthService, 'joinSignedIn'>>;

  beforeEach(async () => {
    clientEmit = vi.fn();
    serverEmit = vi.fn();
    serverTo = vi.fn().mockReturnValue({ emit: serverEmit });
    socket = {
      emit: clientEmit,
    } as unknown as Socket;
    server = { to: serverTo } as unknown as Server;
    status$ = new Subject();
    boardService = { getStatus: vi.fn(), status$ };
    socketAuth = { joinSignedIn: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BoardGateway,
        { provide: BoardService, useValue: boardService },
        { provide: SocketAuthService, useValue: socketAuth },
      ],
    }).compile();

    gateway = module.get<BoardGateway>(BoardGateway);
  });

  describe('handleConnection', () => {
    it('sends nothing to a page that is not signed in', async () => {
      boardService.getStatus.mockReturnValue('online');
      socketAuth.joinSignedIn.mockResolvedValue(false);

      await gateway.handleConnection(socket);

      expect(clientEmit).not.toHaveBeenCalled();
    });

    it('sends a signed-in page the current board status', async () => {
      boardService.getStatus.mockReturnValue('online');
      socketAuth.joinSignedIn.mockResolvedValue(true);

      await gateway.handleConnection(socket);
      expect(clientEmit).toHaveBeenCalledWith('board', { state: 'online' });
      expect(clientEmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('afterInit', () => {
    it('sends nothing until the status changes', () => {
      gateway.afterInit(server);

      expect(serverEmit).not.toHaveBeenCalled();
    });

    it('broadcasts every board status change to signed-in pages', () => {
      gateway.afterInit(server);

      status$.next('offline');

      expect(serverTo).toHaveBeenCalledWith('signed-in');
      expect(serverEmit).toHaveBeenCalledWith('board', { state: 'offline' });
      expect(serverEmit).toHaveBeenCalledTimes(1);
    });
  });
});
