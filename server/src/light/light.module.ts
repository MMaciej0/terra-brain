import { Module } from '@nestjs/common';
import { LightService } from './light.service.js';
import { LightController } from './light.controller.js';
import { MqttModule } from '../mqtt/mqtt.module.js';

@Module({
  imports: [MqttModule],
  providers: [LightService],
  controllers: [LightController],
})
export class LightModule {}
