import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { LightService } from './light.service.js';
import { LightController } from './light.controller.js';
import { MqttModule } from '../mqtt/mqtt.module.js';
import { LightGateway } from './light.gateway.js';

@Module({
  imports: [AuthModule, MqttModule],
  providers: [LightService, LightGateway],
  controllers: [LightController],
  exports: [LightService],
})
export class LightModule {}
