import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DataOnlySerializer } from './data-only.serializer.js';
import { MqttConnectionService } from './mqtt-connection.service.js';

const mqttClientModule = ClientsModule.register([
  {
    name: 'MQTT_CLIENT',
    transport: Transport.MQTT,
    options: {
      url: process.env.MQTT_URL,
      serializer: new DataOnlySerializer(),
    },
  },
]);

/** The connection to the MQTT broker. Feature modules import this to send messages. */
@Module({
  imports: [mqttClientModule],
  exports: [mqttClientModule],
  providers: [MqttConnectionService],
})
export class MqttModule {}
