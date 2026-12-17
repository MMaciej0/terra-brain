import { Test, TestingModule } from '@nestjs/testing';
import { LightController } from './light.controller.js';
import { LightService } from './light.service.js';
import type { Mocked } from 'vitest';

describe('LightController', () => {
  let controller: LightController;
  let lightService: Mocked<
    Pick<LightService, 'sendCommand' | 'updateState' | 'updateBoardStatus'>
  >;

  beforeEach(async () => {
    lightService = {
      sendCommand: vi.fn(),
      updateState: vi.fn(),
      updateBoardStatus: vi.fn(),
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

      expect(lightService.sendCommand).toHaveBeenCalledWith('on');
      expect(lightService.sendCommand).toHaveBeenCalledTimes(1);
    });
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

  describe('handleBoardStatus', () => {
    it('passes a valid status message to the service', () => {
      controller.handleBoardStatus({ state: 'offline' });

      expect(lightService.updateBoardStatus).toHaveBeenCalledWith('offline');
      expect(lightService.updateBoardStatus).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['an unknown status', { state: 'sleeping' }],
      ['a light state', { state: 'on' }],
      ['a missing state', {}],
      ['plain text', 'online'],
    ])('ignores %s', (_name, data) => {
      controller.handleBoardStatus(data);

      expect(lightService.updateBoardStatus).not.toHaveBeenCalled();
    });
  });
});
