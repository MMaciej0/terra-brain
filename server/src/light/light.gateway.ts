import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import { LightService } from './light.service.js';
import type { Server, Socket } from 'socket.io';
import {
  type CommandAck,
  setLightCommandSchema,
  type ReportedLightStateMessage,
} from '@terra-brain/contracts';
import { z } from 'zod';
import {
  SIGNED_IN_ROOM,
  SocketAuthService,
} from '../auth/socket-auth.service.js';

@WebSocketGateway()
export class LightGateway implements OnGatewayConnection, OnGatewayInit {
  constructor(
    private readonly lightService: LightService,
    private readonly socketAuth: SocketAuthService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    if (!(await this.socketAuth.joinSignedIn(client))) {
      return;
    }

    const payload: ReportedLightStateMessage = {
      state: this.lightService.getState(),
    };
    client.emit('light', payload);
  }

  afterInit(server: Server): void {
    this.lightService.state$.subscribe((state) => {
      const payload: ReportedLightStateMessage = { state };
      server.to(SIGNED_IN_ROOM).emit('light', payload);
    });
  }

  @SubscribeMessage('light:set')
  handleSetLightMessage(@MessageBody() data: unknown): CommandAck {
    const validated = setLightCommandSchema.safeParse(data);

    if (!validated.success) {
      return { ok: false, error: z.prettifyError(validated.error) };
    }

    this.lightService.sendCommand(validated.data.state);

    return { ok: true };
  }
}
