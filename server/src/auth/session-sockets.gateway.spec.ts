import { Test, TestingModule } from '@nestjs/testing';
import {
  type AuthenticationEvent,
  AuthenticationEvents,
} from '@nestjs/authentication';
import { Subject } from 'rxjs';
import type { Mock } from 'vitest';
import type { Server } from 'socket.io';
import { SessionSocketsGateway } from './session-sockets.gateway.js';

describe('SessionSocketsGateway', () => {
  let gateway: SessionSocketsGateway;
  let events$: Subject<AuthenticationEvent>;
  let disconnectSockets: Mock;
  let serverIn: Mock;
  let server: Server;

  beforeEach(async () => {
    events$ = new Subject();
    disconnectSockets = vi.fn();
    serverIn = vi.fn().mockReturnValue({ disconnectSockets });
    server = { in: serverIn } as unknown as Server;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionSocketsGateway,
        { provide: AuthenticationEvents, useValue: { events$ } },
      ],
    }).compile();

    gateway = module.get<SessionSocketsGateway>(SessionSocketsGateway);
    gateway.afterInit(server);
  });

  it("closes only the signed-out session's sockets", () => {
    events$.next({ type: 'sign-out', userId: '1', sessionId: 'session-A' });

    expect(serverIn).toHaveBeenCalledWith('session:session-A');
    expect(serverIn).toHaveBeenCalledTimes(1);
    expect(disconnectSockets).toHaveBeenCalledWith(true);
  });

  it('closes nothing on a sign-out without a session id', () => {
    events$.next({ type: 'sign-out', userId: '1', everywhere: true });

    expect(serverIn).not.toHaveBeenCalled();
  });

  it('closes nothing on other events', () => {
    events$.next({ type: 'sign-in', userId: '1', sessionId: 'session-A' });

    expect(serverIn).not.toHaveBeenCalled();
  });
});
