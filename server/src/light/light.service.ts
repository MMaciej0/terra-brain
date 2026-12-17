import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy, MqttRecordBuilder } from '@nestjs/microservices';
import type { BoardStatus, LightState } from './light.schemas.js';

@Injectable()
export class LightService {
  /** Last state the board reported; 'unknown' until its first message after startup. */
  private state: LightState | 'unknown' = 'unknown';

  /** Last board status from terra/status; 'unknown' until its first message after startup. */
  private boardStatus: BoardStatus | 'unknown' = 'unknown';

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
    this.state = state;
  }

  getState(): typeof this.state {
    return this.state;
  }

  /** Remembers whether the board is online. While it's offline, the light state is only the last known one. */
  updateBoardStatus(status: BoardStatus): void {
    this.boardStatus = status;
  }

  getBoardStatus(): typeof this.boardStatus {
    return this.boardStatus;
  }
}
