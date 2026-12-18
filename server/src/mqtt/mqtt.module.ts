import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { type Env } from '../config/env.schema.js';
import { DataOnlySerializer } from './data-only.serializer.js';
import { MqttConnectionService } from './mqtt-connection.service.js';
import { MQTT_CLIENT } from './mqtt.constants.js';

const mqttClientModule = ClientsModule.registerAsync([
  {
    name: MQTT_CLIENT,
    inject: [ConfigService],
    useFactory: (config: ConfigService<Env, true>) => ({
      transport: Transport.MQTT,
      options: {
        url: config.get('MQTT_URL', { infer: true }),
        serializer: new DataOnlySerializer(),
      },
    }),
  },
]);

/** The connection to the MQTT broker. Feature modules import this to send messages. */
@Module({
  imports: [mqttClientModule],
  exports: [mqttClientModule],
  providers: [MqttConnectionService],
})
export class MqttModule {}
