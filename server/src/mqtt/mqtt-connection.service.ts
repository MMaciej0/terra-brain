import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import type { ClientMqtt } from '@nestjs/microservices';
import { MQTT_CLIENT } from './mqtt.constants.js';

/**
 * Opens the MQTT client connection at startup. Nest's client connects only on the first
 * emit otherwise, and until then its `status` stream (used by BoardService) stays silent.
 * Nest itself logs when the client connects, goes offline or reconnects.
 */
@Injectable()
export class MqttConnectionService implements OnModuleInit {
  private readonly logger = new Logger(MqttConnectionService.name);

  constructor(@Inject(MQTT_CLIENT) private readonly client: ClientMqtt) {}

  onModuleInit(): void {
    // Not awaited, so a broker that is down never blocks startup; the client keeps retrying.
    this.client.connect().catch((err: unknown) => {
      this.logger.error(`First MQTT connection failed: ${String(err)}`);
    });
  }
}
