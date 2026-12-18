import { Test, TestingModule } from '@nestjs/testing';
import { LightService } from './light.service.js';
import { MqttRecord } from '@nestjs/microservices';
import type { Mock } from 'vitest';
import { MQTT_CLIENT } from '../mqtt/mqtt.constants.js';

describe('LightService', () => {
  let service: LightService;
  let emit: Mock;

  beforeEach(async () => {
    emit = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [LightService, { provide: MQTT_CLIENT, useValue: { emit } }],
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
    let received: string[];

    beforeEach(() => {
      received = [];
      service.state$.subscribe((s) => received.push(s));
    });

    it('is unknown until the board reports it', () => {
      expect(service.getState()).toBe('unknown');
      expect(received).toEqual(['unknown']);
    });

    it('returns the last state the board reported', () => {
      service.updateState('on');
      service.updateState('off');

      expect(service.getState()).toBe('off');
      expect(received).toEqual(['unknown', 'on', 'off']);
    });

    it('does not change when a command is sent', () => {
      service.sendCommand('on');

      expect(service.getState()).toBe('unknown');
      expect(received).toEqual(['unknown']);
    });

    it('skips a state change when the board repeats', () => {
      service.updateState('off');
      service.updateState('off');
      service.updateState('on');

      expect(received).toEqual(['unknown', 'off', 'on']);
    });
  });
});
