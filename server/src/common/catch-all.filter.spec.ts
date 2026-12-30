import { Logger } from '@nestjs/common';
import { fakeHttpHost } from '../../test/unit/fake-http-host.js';
import { CatchAllFilter } from './catch-all.filter.js';

describe('CatchAllFilter', () => {
  const filter = new CatchAllFilter();
  let logError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('answers 500 internal_error without the real message', () => {
    const { host, response } = fakeHttpHost();

    filter.catch(new Error('relation "users" does not exist'), host);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      code: 'internal_error',
      message: 'Internal server error',
    });
  });

  it('logs the real message and stack', () => {
    const { host } = fakeHttpHost();
    const error = new Error('relation "users" does not exist');

    filter.catch(error, host);

    expect(logError).toHaveBeenCalledWith(error.message, error.stack);
  });

  it('logs something thrown that is not an Error', () => {
    const { host, response } = fakeHttpHost();

    filter.catch('boom', host);

    expect(logError).toHaveBeenCalledWith('boom', undefined);
    expect(response.status).toHaveBeenCalledWith(500);
  });
});
