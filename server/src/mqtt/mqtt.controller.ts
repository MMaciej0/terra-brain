import { Controller, Get, Inject } from '@nestjs/common';
import {
  ClientProxy,
  Ctx,
  EventPattern,
  MqttContext,
  MqttRecordBuilder,
  Payload,
} from '@nestjs/microservices';

@Controller()
export class MqttController {
  constructor(@Inject('MQTT_CLIENT') private readonly client: ClientProxy) {}

  @Get('mqtt/test')
  sendTest() {
    const record = new MqttRecordBuilder<{ state: 'on' | 'off' }>({
      state: 'on',
    })
      .setRetain(true)
      .setQoS(1)
      .build();
    this.client.emit('terra/light/set', record);
    return 'sent';
  }

  @EventPattern<string>('terra/light/state')
  handleLightState(@Payload() data: unknown, @Ctx() context: MqttContext) {
    console.log('Nest payload:', data);
    console.log('Raw payload:', context.getPacket().payload.toString());
  }
}
