import { Test, TestingModule } from '@nestjs/testing';
import { LightController } from './light.controller.js';
import { LightService } from './light.service.js';
import type { Mocked } from 'vitest';

describe('LightController', () => {
  let controller: LightController;
  let lightService: Mocked<Pick<LightService, 'setState'>>;

  beforeEach(async () => {
    lightService = {
      setState: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LightController],
      providers: [{ provide: LightService, useValue: lightService }],
    }).compile();

    controller = module.get<LightController>(LightController);
  });

  describe('setLightState', () => {
    it('passes the state from the body to the service', () => {
      controller.setLightState({ state: 'on' });

      expect(lightService.setState).toHaveBeenCalledWith('on');
      expect(lightService.setState).toHaveBeenCalledTimes(1);
    });
  });
});
