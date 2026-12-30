import { InvalidCredentialsError } from '../auth/auth.errors.js';
import { EmailTakenError } from '../users/users.errors.js';
import { fakeHttpHost } from '../../test/unit/fake-http-host.js';
import { DomainError } from './domain-error.js';
import { DomainErrorFilter } from './domain-error.filter.js';
import { ValidationFailedError } from './validation-failed.error.js';

class UnmappedError extends DomainError {
  readonly code = 'not_found';
}

describe('DomainErrorFilter', () => {
  const filter = new DomainErrorFilter();

  it.each([
    [new InvalidCredentialsError(), 401],
    [new EmailTakenError('ada@example.com'), 409],
  ])('answers %s with its status', (error, status) => {
    const { host, response } = fakeHttpHost();

    filter.catch(error, host);

    expect(response.status).toHaveBeenCalledWith(status);
    expect(response.json).toHaveBeenCalledWith({
      code: error.code,
      message: error.message,
    });
  });

  it('sends details next to code and message', () => {
    const { host, response } = fakeHttpHost();
    const issues = [{ path: 'email', message: 'invalid_email' }];

    filter.catch(new ValidationFailedError(issues), host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      code: 'validation_failed',
      message: 'email: invalid_email',
      issues,
    });
  });

  it('answers 500 for a code without a status', () => {
    const { host, response } = fakeHttpHost();

    filter.catch(new UnmappedError('no status for this one'), host);

    expect(response.status).toHaveBeenCalledWith(500);
  });
});
