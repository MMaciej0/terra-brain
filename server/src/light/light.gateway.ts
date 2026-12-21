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
  setLightCommandSchema,
  type ReportedLightStateMessage,
} from './light.schemas.js';
import type { CommandAck } from '../common/command-ack.js';
import { z } from 'zod';
import { type SessionRecord, WsAuthenticator } from '@nestjs/authentication';

@WebSocketGateway()
export class LightGateway implements OnGatewayConnection, OnGatewayInit {
  constructor(
    private readonly lightService: LightService,
    private readonly wsAuthenticator: WsAuthenticator,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    const auth = await this.wsAuthenticator.authenticateConnection(client);

    if (!auth) {
      return;
    }

    const sessionId = (auth.session as SessionRecord).id;
    await client.join(['signed-in', `session:${sessionId}`]);

    const payload: ReportedLightStateMessage = {
      state: this.lightService.getState(),
    };
    client.emit('light', payload);
  }

  afterInit(server: Server): void {
    this.lightService.state$.subscribe((state) => {
      const payload: ReportedLightStateMessage = { state };
      server.to('signed-in').emit('light', payload);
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
