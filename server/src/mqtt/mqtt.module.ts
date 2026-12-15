import { Module } from '@nestjs/common';
import { MqttController } from './mqtt.controller.js';
import { MqttService } from './mqtt.service.js';

@Module({
  controllers: [MqttController],
  providers: [MqttService]
})
export class MqttModule {}
