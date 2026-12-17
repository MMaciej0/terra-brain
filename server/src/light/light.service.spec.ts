import { Test, TestingModule } from '@nestjs/testing';
import { LightService } from './light.service.js';
import { MqttRecord } from '@nestjs/microservices';
import type { Mock } from 'vitest';

describe('LightService', () => {
  let service: LightService;
  let emit: Mock;

  beforeEach(async () => {
    emit = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [LightService, { provide: 'MQTT_CLIENT', useValue: { emit } }],
    }).compile();

    service = module.get<LightService>(LightService);
  });

  describe('sendCommand', () => {
    it('publishes state on terra/light/set topic', () => {
      service.sendCommand('on');

      expect(emit).toHaveBeenCalledWith(
        'terra/light/set',
        new MqttRecord({ state: 'on' }, { qos: 1, retain: true }),
      );
      expect(emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('state', () => {
    it('is unknown until the board reports it', () => {
      expect(service.getState()).toBe('unknown');
    });

    it('returns the last state the board reported', () => {
      service.updateState('on');
      service.updateState('off');

      expect(service.getState()).toBe('off');
    });

    it('does not change when a command is sent', () => {
      service.sendCommand('on');

      expect(service.getState()).toBe('unknown');
    });
  });

  describe('board status', () => {
    it('is unknown until the first status message', () => {
      expect(service.getBoardStatus()).toBe('unknown');
    });

    it('returns the last status reported', () => {
      service.updateBoardStatus('online');
      service.updateBoardStatus('offline');

      expect(service.getBoardStatus()).toBe('offline');
    });

    it('keeps the last known light state when the board goes offline', () => {
      service.updateState('on');
      service.updateBoardStatus('offline');

      expect(service.getState()).toBe('on');
    });
  });
});
