import { Test, TestingModule } from '@nestjs/testing';
import { MqttController } from './mqtt.controller.js';

describe('MqttController', () => {
  let controller: MqttController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MqttController],
      // A fake client instead of a real broker connection.
      providers: [{ provide: 'MQTT_CLIENT', useValue: { emit: vi.fn() } }],
    }).compile();

    controller = module.get<MqttController>(MqttController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
