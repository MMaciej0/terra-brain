import { Test, TestingModule } from '@nestjs/testing';
import { LightService } from './light.service.js';
import { LightState } from './types.js';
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

  describe('setState', () => {
    it('publishes state on terra/light/set topic', () => {
      const state = LightState.on;
      const result = service.setState(state);

      expect(result).toEqual({ state });
      expect(emit).toHaveBeenCalledWith(
        'terra/light/set',
        new MqttRecord({ state: 'on' }, { qos: 1, retain: true }),
      );
      expect(emit).toHaveBeenCalledTimes(1);
    });
  });
});
