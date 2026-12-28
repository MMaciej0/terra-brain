import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
} from '@nestjs/websockets';
import { BoardService } from './board.service.js';
import type { Server, Socket } from 'socket.io';
import type { ReportedBoardStatusMessage } from '@terra-brain/contracts';
import {
  SIGNED_IN_ROOM,
  SocketAuthService,
} from '../auth/socket-auth.service.js';

/**
 * Same pattern as LightGateway: a snapshot on connect, then every change.
 * Differs: no commands, the page can't control the board.
 */
@WebSocketGateway()
export class BoardGateway implements OnGatewayConnection, OnGatewayInit {
  constructor(
    private readonly boardService: BoardService,
    private readonly socketAuth: SocketAuthService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    if (!(await this.socketAuth.joinSignedIn(client))) {
      return;
    }

    const payload: ReportedBoardStatusMessage = {
      state: this.boardService.getStatus(),
    };
    client.emit('board', payload);
  }

  afterInit(server: Server): void {
    this.boardService.status$.subscribe((state) => {
      const payload: ReportedBoardStatusMessage = { state };
      server.to(SIGNED_IN_ROOM).emit('board', payload);
    });
  }
}
