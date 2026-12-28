import {
  type AuthenticationResult,
  type SessionRecord,
  WsAuthenticator,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import type { Socket } from 'socket.io';

type AuthCheck = Promise<AuthenticationResult<unknown, unknown> | null>;

/** Room names SessionSocketsGateway relies on to close a session's sockets at sign-out. */
export const SIGNED_IN_ROOM = 'signed-in';
export const sessionRoom = (sessionId: string) => `session:${sessionId}`;

@Injectable()
export class SocketAuthService {
  constructor(private readonly wsAuthenticator: WsAuthenticator) {}

  /**
   * Checks the page's session and, if it's valid, joins the signed-in and session rooms.
   * Returns whether the page is signed in.
   *
   * Every gateway's handleConnection gets the same socket at the same time, so the
   * check is stored on the socket and shared: one session lookup per connection, not
   * one per gateway. The promise is stored, not the result, so that gateways calling
   * before the first check has finished wait for it instead of starting their own.
   */
  async joinSignedIn(client: Socket): Promise<boolean> {
    if (client.data.auth === undefined) {
      client.data.auth = this.wsAuthenticator.authenticateConnection(client);
    }

    const auth = await (client.data.auth as AuthCheck);

    if (!auth) {
      return false;
    }

    const sessionId = (auth.session as SessionRecord).id;
    await client.join([SIGNED_IN_ROOM, sessionRoom(sessionId)]);

    return true;
  }
}
