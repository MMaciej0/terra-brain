import { Test, TestingModule } from '@nestjs/testing';
import { WsAuthenticator } from '@nestjs/authentication';
import type { Mock, Mocked } from 'vitest';
import type { Socket } from 'socket.io';
import { SocketAuthService } from './socket-auth.service.js';

describe('SocketAuthService', () => {
  let service: SocketAuthService;
  let wsAuthenticator: Mocked<Pick<WsAuthenticator, 'authenticateConnection'>>;
  let clientJoin: Mock;
  let socket: Socket;

  const signedIn = { user: {}, session: { id: 'session-1' } };

  beforeEach(async () => {
    clientJoin = vi.fn();
    // A real socket starts with an empty data object; the service keeps its check there.
    socket = { data: {}, join: clientJoin } as unknown as Socket;
    wsAuthenticator = { authenticateConnection: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SocketAuthService,
        { provide: WsAuthenticator, useValue: wsAuthenticator },
      ],
    }).compile();

    service = module.get<SocketAuthService>(SocketAuthService);
  });

  it('lets a signed-in page join the signed-in and session rooms', async () => {
    wsAuthenticator.authenticateConnection.mockResolvedValue(signedIn);

    await expect(service.joinSignedIn(socket)).resolves.toBe(true);

    expect(clientJoin).toHaveBeenCalledWith(['signed-in', 'session:session-1']);
  });

  it('keeps a page that is not signed in out of every room', async () => {
    wsAuthenticator.authenticateConnection.mockResolvedValue(null);

    await expect(service.joinSignedIn(socket)).resolves.toBe(false);

    expect(clientJoin).not.toHaveBeenCalled();
  });

  it('checks the session once when several gateways ask at the same time', async () => {
    wsAuthenticator.authenticateConnection.mockResolvedValue(signedIn);

    const results = await Promise.all([
      service.joinSignedIn(socket),
      service.joinSignedIn(socket),
      service.joinSignedIn(socket),
    ]);

    expect(results).toEqual([true, true, true]);
    expect(wsAuthenticator.authenticateConnection).toHaveBeenCalledTimes(1);
  });

  it('checks each socket separately', async () => {
    wsAuthenticator.authenticateConnection.mockResolvedValue(signedIn);
    const other = { data: {}, join: vi.fn() } as unknown as Socket;

    await service.joinSignedIn(socket);
    await service.joinSignedIn(other);

    expect(wsAuthenticator.authenticateConnection).toHaveBeenCalledTimes(2);
  });
});
