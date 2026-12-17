import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
} from '@nestjs/websockets';
import { LightService } from './light.service.js';
import type { Server, Socket } from 'socket.io';
import type { ReportedLightStateMessage } from './light.schemas.js';

@WebSocketGateway()
export class LightGateway implements OnGatewayConnection, OnGatewayInit {
  constructor(private readonly lightService: LightService) {}

  handleConnection(client: Socket): void {
    const payload: ReportedLightStateMessage = {
      state: this.lightService.getState(),
    };
    client.emit('light', payload);
  }

  afterInit(server: Server): void {
    this.lightService.state$.subscribe((state) => {
      const payload: ReportedLightStateMessage = { state };
      server.emit('light', payload);
    });
  }
}
