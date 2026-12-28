import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { type SessionRecord, WsAuthenticator } from '@nestjs/authentication';
import { ClimateService } from './climate.service.js';
import type { ReportedClimateMessage } from '@terra-brain/contracts';

/** Same pattern as BoardGateway: a snapshot on connect, then every new reading. */
@WebSocketGateway()
export class ClimateGateway implements OnGatewayConnection, OnGatewayInit {
  constructor(
    private readonly climateService: ClimateService,
    private readonly wsAuthenticator: WsAuthenticator,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    const auth = await this.wsAuthenticator.authenticateConnection(client);

    if (!auth) {
      return;
    }

    const sessionId = (auth.session as SessionRecord).id;
    await client.join(['signed-in', `session:${sessionId}`]);

    const payload: ReportedClimateMessage = {
      reading: this.climateService.getReading(),
    };
    client.emit('climate', payload);
  }

  afterInit(server: Server): void {
    this.climateService.reading$.subscribe((reading) => {
      const payload: ReportedClimateMessage = { reading };
      server.to('signed-in').emit('climate', payload);
    });
  }
}
