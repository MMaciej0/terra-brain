import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy, MqttRecordBuilder } from '@nestjs/microservices';
import { BehaviorSubject, distinctUntilChanged } from 'rxjs';
import type { LightState, ReportedLightState } from './light.schemas.js';

@Injectable()
export class LightService {
  /**
   * Last state the board reported; 'unknown' until its first message after startup.
   * Only trustworthy while the board is online (see BoardService).
   */
  private readonly state = new BehaviorSubject<ReportedLightState>('unknown');

  /** Emits the current state to each new subscriber, then every change (repeats are skipped). Read-only for others. */
  readonly state$ = this.state.asObservable().pipe(distinctUntilChanged());

  constructor(@Inject('MQTT_CLIENT') private readonly client: ClientProxy) {}

  /** Asks the board to switch the light. The real state arrives later on terra/light/state. */
  sendCommand(state: LightState): void {
    const payload = new MqttRecordBuilder({ state })
      .setQoS(1)
      .setRetain(true)
      .build();
    this.client.emit('terra/light/set', payload);
  }

  /** Remembers the state the board reported. */
  updateState(state: LightState): void {
    this.state.next(state);
  }

  getState(): ReportedLightState {
    return this.state.getValue();
  }
}
