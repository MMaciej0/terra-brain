import type { ApiErrorCode } from '@terra-brain/contracts';

/** A broken business rule. `code` is a stable name that clients (the page, the CLI) can rely on and translate. */
export abstract class DomainError extends Error {
  abstract readonly code: ApiErrorCode;
  /** Extra fields sent to the client next to `code` and `message`. */
  readonly details?: Record<string, unknown>;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
