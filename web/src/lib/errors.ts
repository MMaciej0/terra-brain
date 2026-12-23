export class NetworkError extends Error {
  override readonly name = 'NetworkError';
  readonly code = 'NETWORK_ERROR';

  constructor(options?: ErrorOptions) {
    super('Failed to fetch.', options);
  }
}

export class ApiError extends Error {
  override readonly name = 'ApiError';
  readonly status: number;
  // Missing when the body isn't ours: nginx's 502 page, or Nest's own 401/429 body.
  readonly code: string | undefined;

  constructor(status: number, code?: string, message?: string) {
    super(message ?? `Request failed with status ${status}.`);
    this.status = status;
    this.code = code;
  }
}

export class ContractError extends Error {
  override readonly name = 'ContractError';
  readonly code = 'CONTRACT_ERROR';

  field: string;

  constructor(field: string, message: string, options?: ErrorOptions) {
    super(field ? `${field}: ${message}` : message, options);
    this.field = field;
  }
}

export type ErrorKey =
  'invalid_credentials' | 'too_many_attempts' | 'network' | 'unknown';

export const errorKey = (error: unknown): ErrorKey => {
  if (error instanceof NetworkError) {
    return 'network';
  }

  if (error instanceof ApiError) {
    // The throttler's 429 has Nest's own body, without our code.
    if (error.status === 429) {
      return 'too_many_attempts';
    }
    if (error.code === 'invalid_credentials') {
      return 'invalid_credentials';
    }
  }

  return 'unknown';
};
