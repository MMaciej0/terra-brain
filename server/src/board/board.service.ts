import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientMqtt, MqttStatus } from '@nestjs/microservices';
import type { BoardStatus } from './board.schemas.js';

@Injectable()
export class BoardService implements OnModuleInit {
  /**
   * Last status from terra/status; 'unknown' until its first message after startup,
   * and again while the broker is unreachable (then not even the last will can arrive).
   * Other features' states (light, later pump) can be trusted only while this is 'online'.
   */
  private status: BoardStatus | 'unknown' = 'unknown';

  constructor(@Inject('MQTT_CLIENT') private readonly client: ClientMqtt) {}

  onModuleInit(): void {
    this.client.status.subscribe((status) => this.onBrokerStatusChange(status));
  }

  /** Remembers whether the board is online. */
  updateStatus(status: BoardStatus): void {
    this.status = status;
  }

  getStatus(): typeof this.status {
    return this.status;
  }

  /**
   * Forgets the board status when the broker connection is lost. After reconnecting,
   * the broker re-sends the retained terra/status message, which sets it again.
   */
  onBrokerStatusChange(status: MqttStatus): void {
    if (status !== 'connected') {
      this.status = 'unknown';
    }
  }
}
