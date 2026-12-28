import { Test, TestingModule } from '@nestjs/testing';
import type { Mock, Mocked } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { Subject } from 'rxjs';
import type { ClimateReading } from '@terra-brain/contracts';
import { WsAuthenticator } from '@nestjs/authentication';
import { ClimateGateway } from './climate.gateway.js';
import { ClimateService } from './climate.service.js';

describe('ClimateGateway', () => {
  let gateway: ClimateGateway;
  let clientEmit: Mock;
  let clientJoin: Mock;
  let socket: Socket;
  let reading$: Subject<ClimateReading | null>;
  let serverEmit: Mock;
  let serverTo: Mock;
  let server: Server;
  let climateService: Mocked<Pick<ClimateService, 'getReading' | 'reading$'>>;
  let wsAuthenticator: Mocked<Pick<WsAuthenticator, 'authenticateConnection'>>;

  const reading: ClimateReading = { temperature: 23.1, humidity: 50.8 };

  beforeEach(async () => {
    clientEmit = vi.fn();
    clientJoin = vi.fn();
    serverEmit = vi.fn();
    serverTo = vi.fn().mockReturnValue({ emit: serverEmit });
    socket = { emit: clientEmit, join: clientJoin } as unknown as Socket;
    server = { to: serverTo } as unknown as Server;
    reading$ = new Subject();
    climateService = { getReading: vi.fn(), reading$ };
    wsAuthenticator = { authenticateConnection: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClimateGateway,
        { provide: ClimateService, useValue: climateService },
        { provide: WsAuthenticator, useValue: wsAuthenticator },
      ],
    }).compile();

    gateway = module.get<ClimateGateway>(ClimateGateway);
  });

  describe('handleConnection', () => {
    it('sends nothing to a page that is not signed in', async () => {
      climateService.getReading.mockReturnValue(reading);
      wsAuthenticator.authenticateConnection.mockResolvedValue(null);

      await gateway.handleConnection(socket);

      expect(clientEmit).not.toHaveBeenCalled();
      expect(clientJoin).not.toHaveBeenCalled();
    });

    it('lets a signed-in page join and sends it the current reading', async () => {
      climateService.getReading.mockReturnValue(reading);
      wsAuthenticator.authenticateConnection.mockResolvedValue({
        user: {},
        session: { id: 'session-1' },
      });

      await gateway.handleConnection(socket);

      expect(clientJoin).toHaveBeenCalledWith([
        'signed-in',
        'session:session-1',
      ]);
      expect(clientEmit).toHaveBeenCalledWith('climate', { reading });
      expect(clientEmit).toHaveBeenCalledTimes(1);
    });

    it('sends a null reading when there is none yet', async () => {
      climateService.getReading.mockReturnValue(null);
      wsAuthenticator.authenticateConnection.mockResolvedValue({
        user: {},
        session: { id: 'session-1' },
      });

      await gateway.handleConnection(socket);

      expect(clientEmit).toHaveBeenCalledWith('climate', { reading: null });
    });
  });

  describe('afterInit', () => {
    it('sends nothing until a reading arrives', () => {
      gateway.afterInit(server);

      expect(serverEmit).not.toHaveBeenCalled();
    });

    it('broadcasts every reading to signed-in pages', () => {
      gateway.afterInit(server);

      reading$.next(reading);

      expect(serverTo).toHaveBeenCalledWith('signed-in');
      expect(serverEmit).toHaveBeenCalledWith('climate', { reading });
      expect(serverEmit).toHaveBeenCalledTimes(1);
    });

    it('broadcasts a null reading when the board goes away', () => {
      gateway.afterInit(server);

      reading$.next(null);

      expect(serverEmit).toHaveBeenCalledWith('climate', { reading: null });
    });
  });
});
