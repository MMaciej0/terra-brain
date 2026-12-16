import { Test, TestingModule } from '@nestjs/testing';
import { LightController } from './light.controller.js';
import { LightService } from './light.service.js';
import { LightState } from './types.js';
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
    it('returns new light state which is same as sent body', () => {
      lightService.setState.mockReturnValue({ state: LightState.on });
      const result = controller.setLightState(LightState.on);

      expect(lightService.setState).toHaveBeenCalledWith('on');
      expect(result).toEqual({ state: 'on' });
    });
  });
});
