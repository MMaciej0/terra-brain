import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy, MqttRecordBuilder } from '@nestjs/microservices';
import { BehaviorSubject, distinctUntilChanged } from 'rxjs';
import type { LightState, ReportedLightState } from '@terra-brain/contracts';
import { MQTT_CLIENT } from '../mqtt/mqtt.constants.js';

@Injectable()
export class LightService {
  /**
   * Last state the board reported; 'unknown' until its first message after startup.
   * Only trustworthy while the board is online (see BoardService).
   */
  private readonly state = new BehaviorSubject<ReportedLightState>('unknown');

  readonly state$ = this.state.asObservable().pipe(distinctUntilChanged());

  constructor(@Inject(MQTT_CLIENT) private readonly client: ClientProxy) {}

  /** Asks the board to switch the light. The real state arrives later on terra/light/state. */
  sendCommand(state: LightState): void {
    const payload = new MqttRecordBuilder({ state })
      .setQoS(1)
      .setRetain(true)
      .build();
    this.client.emit('terra/light/set', payload);
  }

  updateState(state: LightState): void {
    this.state.next(state);
  }

  getState(): ReportedLightState {
    return this.state.getValue();
  }
}
