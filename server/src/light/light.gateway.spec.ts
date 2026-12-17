import { Test, TestingModule } from '@nestjs/testing';
import { LightGateway } from './light.gateway.js';
import { LightService } from './light.service.js';
import type { Mock, Mocked } from 'vitest';
import type { Socket } from 'socket.io';

describe('LightGateway', () => {
  let gateway: LightGateway;
  let emit: Mock;
  let socket: Socket;
  let lightService: Mocked<Pick<LightService, 'getState'>>;

  beforeEach(async () => {
    emit = vi.fn();
    // A real Socket has many fields; the gateway only calls emit.
    socket = { emit } as unknown as Socket;
    lightService = { getState: vi.fn() };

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

      expect(emit).toHaveBeenCalledWith('light', { state: 'on' });
      expect(emit).toHaveBeenCalledTimes(1);
    });
  });
});
