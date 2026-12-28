import { Test, TestingModule } from '@nestjs/testing';
import type { Mocked } from 'vitest';
import { ClimateController } from './climate.controller.js';
import { ClimateService } from './climate.service.js';

describe('ClimateController', () => {
  let controller: ClimateController;
  let climateService: Mocked<Pick<ClimateService, 'updateReading'>>;

  beforeEach(async () => {
    climateService = {
      updateReading: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClimateController],
      providers: [{ provide: ClimateService, useValue: climateService }],
    }).compile();

    controller = module.get<ClimateController>(ClimateController);
  });

  describe('handleReading', () => {
    it('passes a valid reading to the service', () => {
      controller.handleReading({ temperature: 23.1, humidity: 50.8 });

      expect(climateService.updateReading).toHaveBeenCalledWith({
        temperature: 23.1,
        humidity: 50.8,
      });
      expect(climateService.updateReading).toHaveBeenCalledTimes(1);
    });

    it('drops keys it does not know', () => {
      controller.handleReading({
        temperature: 23.1,
        humidity: 50.8,
        dewPoint: 12.2,
      });

      expect(climateService.updateReading).toHaveBeenCalledWith({
        temperature: 23.1,
        humidity: 50.8,
      });
    });

    it.each([
      ['numbers sent as text', { temperature: '23.1', humidity: '50.8' }],
      ['a null value', { temperature: null, humidity: 50.8 }],
      ['a missing humidity', { temperature: 23.1 }],
      ['a light state', { state: 'on' }],
      ['plain text', '23.1'],
    ])('ignores %s', (_name, data) => {
      controller.handleReading(data);

      expect(climateService.updateReading).not.toHaveBeenCalled();
    });
  });
});
