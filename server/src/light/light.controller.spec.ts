import { Test, TestingModule } from '@nestjs/testing';
import { LightController } from './light.controller.js';
import { LightService } from './light.service.js';
import type { Mocked } from 'vitest';

describe('LightController', () => {
  let controller: LightController;
  let lightService: Mocked<Pick<LightService, 'updateState'>>;

  beforeEach(async () => {
    lightService = { updateState: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LightController],
      providers: [{ provide: LightService, useValue: lightService }],
    }).compile();

    controller = module.get<LightController>(LightController);
  });

  describe('handleLightState', () => {
    it('passes a valid board message to the service', () => {
      controller.handleLightState({ state: 'on' });

      expect(lightService.updateState).toHaveBeenCalledWith('on');
      expect(lightService.updateState).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['an unknown state', { state: 'blue' }],
      ['a missing state', {}],
      ['plain text', 'on'],
      ['null', null],
    ])('ignores %s', (_name, data) => {
      controller.handleLightState(data);

      expect(lightService.updateState).not.toHaveBeenCalled();
    });
  });
});
