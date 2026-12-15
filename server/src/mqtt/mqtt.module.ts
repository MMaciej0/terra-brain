import { Module } from '@nestjs/common';
import { MqttController } from './mqtt.controller.js';
import { MqttService } from './mqtt.service.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DataOnlySerializer } from './data-only.serializer.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'MQTT_CLIENT',
        transport: Transport.MQTT,
        options: {
          url: process.env.MQTT_URL,
          serializer: new DataOnlySerializer(),
        },
      },
    ]),
  ],
  controllers: [MqttController],
  providers: [MqttService],
})
export class MqttModule {}
