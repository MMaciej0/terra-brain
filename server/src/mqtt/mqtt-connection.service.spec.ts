import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';
import { MqttConnectionService } from './mqtt-connection.service.js';
import { MQTT_CLIENT } from './mqtt.constants.js';

describe('MqttConnectionService', () => {
  let service: MqttConnectionService;
  let connect: Mock;

  beforeEach(async () => {
    connect = vi.fn().mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MqttConnectionService,
        { provide: MQTT_CLIENT, useValue: { connect } },
      ],
    }).compile();

    service = module.get<MqttConnectionService>(MqttConnectionService);
  });

  it('connects the client at startup', () => {
    service.onModuleInit();

    expect(connect).toHaveBeenCalledTimes(1);
  });

  it('does not throw when the broker is down at startup', async () => {
    connect.mockRejectedValue(new Error('broker down'));

    expect(() => service.onModuleInit()).not.toThrow();
    // Let the rejected promise settle: an unhandled rejection would fail the run.
    await new Promise((resolve) => setImmediate(resolve));
  });
});
