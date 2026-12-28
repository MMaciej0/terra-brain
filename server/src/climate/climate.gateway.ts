import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import {
  SIGNED_IN_ROOM,
  SocketAuthService,
} from '../auth/socket-auth.service.js';
import { ClimateService } from './climate.service.js';
import type { ReportedClimateMessage } from '@terra-brain/contracts';

/** Same pattern as BoardGateway: a snapshot on connect, then every new reading. */
@WebSocketGateway()
export class ClimateGateway implements OnGatewayConnection, OnGatewayInit {
  constructor(
    private readonly climateService: ClimateService,
    private readonly socketAuth: SocketAuthService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    if (!(await this.socketAuth.joinSignedIn(client))) {
      return;
    }

    const payload: ReportedClimateMessage = {
      reading: this.climateService.getReading(),
    };
    client.emit('climate', payload);
  }

  afterInit(server: Server): void {
    this.climateService.reading$.subscribe((reading) => {
      const payload: ReportedClimateMessage = { reading };
      server.to(SIGNED_IN_ROOM).emit('climate', payload);
    });
  }
}
