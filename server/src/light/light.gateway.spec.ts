import { Test, TestingModule } from '@nestjs/testing';
import { LightGateway } from './light.gateway.js';
import { LightService } from './light.service.js';
import type { Mock, Mocked } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { Subject } from 'rxjs';
import type { ReportedLightState } from '@terra-brain/contracts';
import { WsAuthenticator } from '@nestjs/authentication';

describe('LightGateway', () => {
  let gateway: LightGateway;
  let clientEmit: Mock;
  let clientJoin: Mock;
  let socket: Socket;
  let state$: Subject<ReportedLightState>;
  let serverEmit: Mock;
  let serverTo: Mock;
  let server: Server;
  let lightService: Mocked<
    Pick<LightService, 'getState' | 'state$' | 'sendCommand'>
  >;
  let wsAuthenticator: Mocked<Pick<WsAuthenticator, 'authenticateConnection'>>;

  beforeEach(async () => {
    clientEmit = vi.fn();
    clientJoin = vi.fn();
    serverEmit = vi.fn();
    serverTo = vi.fn().mockReturnValue({ emit: serverEmit });
    socket = {
      emit: clientEmit,
      join: clientJoin,
    } as unknown as Socket;
    server = { to: serverTo } as unknown as Server;
    state$ = new Subject();
    lightService = { getState: vi.fn(), state$, sendCommand: vi.fn() };
    wsAuthenticator = { authenticateConnection: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LightGateway,
        { provide: LightService, useValue: lightService },
        { provide: WsAuthenticator, useValue: wsAuthenticator },
      ],
    }).compile();

    gateway = module.get<LightGateway>(LightGateway);
  });

  describe('handleConnection', () => {
    it('sends nothing to a page that is not signed in', async () => {
      lightService.getState.mockReturnValue('on');
      wsAuthenticator.authenticateConnection.mockResolvedValue(null);

      await gateway.handleConnection(socket);

      expect(clientJoin).not.toHaveBeenCalled();
      expect(clientEmit).not.toHaveBeenCalled();
    });

    it('lets a signed-in page join and sends it the current light state', async () => {
      lightService.getState.mockReturnValue('on');
      wsAuthenticator.authenticateConnection.mockResolvedValue({
        user: {},
        session: { id: 'session-1' },
      });

      await gateway.handleConnection(socket);

      expect(clientJoin).toHaveBeenCalledWith([
        'signed-in',
        'session:session-1',
      ]);
      expect(clientEmit).toHaveBeenCalledWith('light', { state: 'on' });
      expect(clientEmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('afterInit', () => {
    it('sends nothing until the state changes', () => {
      gateway.afterInit(server);

      expect(serverEmit).not.toHaveBeenCalled();
    });

    it('broadcasts every light state change to signed-in pages', () => {
      gateway.afterInit(server);

      state$.next('on');

      expect(serverTo).toHaveBeenCalledWith('signed-in');
      expect(serverEmit).toHaveBeenCalledWith('light', { state: 'on' });
      expect(serverEmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('handleSetLightMessage', () => {
    it('sends a valid command to the board and acks ok', () => {
      const ack = gateway.handleSetLightMessage({ state: 'on' });

      expect(lightService.sendCommand).toHaveBeenCalledWith('on');
      expect(lightService.sendCommand).toHaveBeenCalledTimes(1);
      expect(ack).toEqual({ ok: true });
    });

    it('rejects an invalid command without sending it', () => {
      const ack = gateway.handleSetLightMessage({ state: 'dim' });

      expect(lightService.sendCommand).not.toHaveBeenCalled();
      // Only check that there is an error text; its exact wording belongs to Zod.
      expect(ack).toEqual({ ok: false, error: expect.any(String) });
    });
  });
});
