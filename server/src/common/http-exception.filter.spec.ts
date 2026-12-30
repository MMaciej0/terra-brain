import {
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { fakeHttpHost } from '../../test/unit/fake-http-host.js';
import { HttpExceptionFilter } from './http-exception.filter.js';

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  it.each([
    [new UnauthorizedException(), 401, 'unauthorized'],
    [new NotFoundException(), 404, 'not_found'],
    [new ThrottlerException(), 429, 'too_many_requests'],
  ])('answers %s with its code', (exception, status, code) => {
    const { host, response } = fakeHttpHost();

    filter.catch(exception, host);

    expect(response.status).toHaveBeenCalledWith(status);
    expect(response.json).toHaveBeenCalledWith({
      code,
      message: exception.message,
    });
  });

  it('keeps the status of an unmapped exception and answers http_error', () => {
    const { host, response } = fakeHttpHost();

    filter.catch(new ForbiddenException(), host);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith({
      code: 'http_error',
      message: 'Forbidden',
    });
  });
});
