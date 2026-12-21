import { Test, TestingModule } from '@nestjs/testing';
import { BoardGateway } from './board.gateway.js';
import { BoardService } from './board.service.js';
import type { Mock, Mocked } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { Subject } from 'rxjs';
import type { ReportedBoardStatus } from './board.schemas.js';
import { WsAuthenticator } from '@nestjs/authentication';

describe('BoardGateway', () => {
  let gateway: BoardGateway;
  let clientEmit: Mock;
  let clientJoin: Mock;
  let socket: Socket;
  let status$: Subject<ReportedBoardStatus>;
  let serverEmit: Mock;
  let server: Server;
  let boardService: Mocked<Pick<BoardService, 'getStatus' | 'status$'>>;
  let wsAuthenticator: Mocked<Pick<WsAuthenticator, 'authenticateConnection'>>;

  beforeEach(async () => {
    clientEmit = vi.fn();
    clientJoin = vi.fn();
    serverEmit = vi.fn();
    socket = { emit: clientEmit, join: clientJoin } as unknown as Socket;
    server = { emit: serverEmit } as unknown as Server;
    status$ = new Subject();
    boardService = { getStatus: vi.fn(), status$ };
    wsAuthenticator = { authenticateConnection: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BoardGateway,
        { provide: BoardService, useValue: boardService },
        { provide: WsAuthenticator, useValue: wsAuthenticator },
      ],
    }).compile();

    gateway = module.get<BoardGateway>(BoardGateway);
  });

  describe('handleConnection', () => {
    it('sends nothing to a page that is not signed in', async () => {
      boardService.getStatus.mockReturnValue('online');
      wsAuthenticator.authenticateConnection.mockResolvedValue(null);

      await gateway.handleConnection(socket);

      expect(clientEmit).not.toHaveBeenCalled();
      expect(clientJoin).not.toHaveBeenCalled();
    });

    it('lets a signed-in page join and sends it the current board status', async () => {
      boardService.getStatus.mockReturnValue('online');
      wsAuthenticator.authenticateConnection.mockResolvedValue({ user: {} });

      await gateway.handleConnection(socket);

      expect(clientJoin).toHaveBeenCalledWith('signed-in');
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
