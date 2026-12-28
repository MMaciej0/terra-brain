import { Module } from '@nestjs/common';
import { BoardModule } from '../board/board.module.js';
import { MqttModule } from '../mqtt/mqtt.module.js';
import { ClimateController } from './climate.controller.js';
import { ClimateGateway } from './climate.gateway.js';
import { ClimateService } from './climate.service.js';

@Module({
  imports: [MqttModule, BoardModule],
  providers: [ClimateService, ClimateGateway],
  controllers: [ClimateController],
})
export class ClimateModule {}
