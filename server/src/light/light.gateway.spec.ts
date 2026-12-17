import { Test, TestingModule } from '@nestjs/testing';
import { LightGateway } from './light.gateway.js';
import { LightService } from './light.service.js';
import type { Mock, Mocked } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { Subject } from 'rxjs';
import type { ReportedLightState } from './light.schemas.js';

describe('LightGateway', () => {
  let gateway: LightGateway;
  let clientEmit: Mock;
  let socket: Socket;
  let state$: Subject<ReportedLightState>;
  let serverEmit: Mock;
  let server: Server;
  let lightService: Mocked<Pick<LightService, 'getState' | 'state$'>>;

  beforeEach(async () => {
    clientEmit = vi.fn();
    serverEmit = vi.fn();
    // A real Socket has many fields; the gateway only calls emit.
    socket = { emit: clientEmit } as unknown as Socket;
    server = { emit: serverEmit } as unknown as Server;
    state$ = new Subject();
    lightService = { getState: vi.fn(), state$ };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LightGateway,
        { provide: LightService, useValue: lightService },
      ],
    }).compile();

    gateway = module.get<LightGateway>(LightGateway);
  });

  describe('handleConnection', () => {
    it('sends the current light state to a page that connects', () => {
      lightService.getState.mockReturnValue('on');

      gateway.handleConnection(socket);

      expect(clientEmit).toHaveBeenCalledWith('light', { state: 'on' });
      expect(clientEmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('afterInit', () => {
    it('sends nothing until the state changes', () => {
      gateway.afterInit(server);

      expect(serverEmit).not.toHaveBeenCalled();
    });

    it('broadcasts every light state change to all pages', () => {
      gateway.afterInit(server);

      state$.next('on');

      expect(serverEmit).toHaveBeenCalledWith('light', { state: 'on' });
      expect(serverEmit).toHaveBeenCalledTimes(1);
    });
  });
});
