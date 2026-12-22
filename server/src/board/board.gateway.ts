import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
} from '@nestjs/websockets';
import { BoardService } from './board.service.js';
import type { Server, Socket } from 'socket.io';
import type { ReportedBoardStatusMessage } from '@terra-brain/contracts';
import { type SessionRecord, WsAuthenticator } from '@nestjs/authentication';

/**
 * Same pattern as LightGateway: a snapshot on connect, then every change.
 * Differs: no commands, the page can't control the board.
 */
@WebSocketGateway()
export class BoardGateway implements OnGatewayConnection, OnGatewayInit {
  constructor(
    private readonly boardService: BoardService,
    private readonly wsAuthenticator: WsAuthenticator,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    const auth = await this.wsAuthenticator.authenticateConnection(client);

    if (!auth) {
      return;
    }

    const sessionId = (auth.session as SessionRecord).id;
    await client.join(['signed-in', `session:${sessionId}`]);

    const payload: ReportedBoardStatusMessage = {
      state: this.boardService.getStatus(),
    };
    client.emit('board', payload);
  }

  afterInit(server: Server): void {
    this.boardService.status$.subscribe((state) => {
      const payload: ReportedBoardStatusMessage = { state };
      server.to('signed-in').emit('board', payload);
    });
  }
}
