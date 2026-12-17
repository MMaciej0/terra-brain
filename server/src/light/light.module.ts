import { Module } from '@nestjs/common';
import { LightService } from './light.service.js';
import { LightController } from './light.controller.js';
import { MqttModule } from '../mqtt/mqtt.module.js';
import { LightGateway } from './light.gateway.js';

@Module({
  imports: [MqttModule],
  providers: [LightService, LightGateway],
  controllers: [LightController],
})
export class LightModule {}
