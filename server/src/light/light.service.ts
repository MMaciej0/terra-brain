import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy, MqttRecordBuilder } from '@nestjs/microservices';
import type { LightState } from './light.schemas.js';

@Injectable()
export class LightService {
  constructor(@Inject('MQTT_CLIENT') private readonly client: ClientProxy) {}

  setState(state: LightState) {
    const payload = new MqttRecordBuilder({ state })
      .setQoS(1)
      .setRetain(true)
      .build();
    this.client.emit('terra/light/set', payload);
    return { state };
  }
}
