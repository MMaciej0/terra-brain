import { AuthenticationEvents } from '@nestjs/authentication';
import { OnGatewayInit, WebSocketGateway } from '@nestjs/websockets';
import type { Server } from 'socket.io';
import { sessionRoom } from './socket-auth.service.js';

/**
 * Guards check only messages coming in, so a signed-out socket would keep
 * receiving broadcasts until its tab closes. This closes it at sign-out.
 */
@WebSocketGateway()
export class SessionSocketsGateway implements OnGatewayInit {
  constructor(private readonly authenticationEvents: AuthenticationEvents) {}

  afterInit(server: Server): void {
    this.authenticationEvents.events$.subscribe((event) => {
      if (event.type !== 'sign-out' || !event.sessionId) {
        return;
      }

      server.in(sessionRoom(event.sessionId)).disconnectSockets(true);
    });
  }
}
