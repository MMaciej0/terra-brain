import type { ArgumentsHost } from '@nestjs/common';
import type { Mock } from 'vitest';

interface FakeHttpHost {
  host: ArgumentsHost;
  response: { status: Mock; json: Mock };
}

/** An HTTP host whose response records what a filter sends. */
export const fakeHttpHost = (): FakeHttpHost => {
  const response = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  const host = {
    switchToHttp: () => ({ getResponse: () => response }),
  } as unknown as ArgumentsHost;

  return { host, response };
};
