import { OnGatewayConnection, WebSocketGateway } from '@nestjs/websockets';
import { LightService } from './light.service.js';
import type { Socket } from 'socket.io';
import type { ReportedLightStateMessage } from './light.schemas.js';

@WebSocketGateway()
export class LightGateway implements OnGatewayConnection {
  constructor(private readonly lightService: LightService) {}

  handleConnection(client: Socket): void {
    const payload: ReportedLightStateMessage = {
      state: this.lightService.getState(),
    };
    client.emit('light', payload);
  }
}
