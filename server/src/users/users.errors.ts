import { DomainError } from '../common/domain-error.js';

export class EmailTakenError extends DomainError {
  readonly code = 'email_taken';

  constructor(readonly email: string) {
    super(`A user with email ${email} already exists`);
  }
}
