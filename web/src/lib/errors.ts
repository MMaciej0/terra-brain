import type { ApiErrorCode } from '@terra-brain/contracts';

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
  // Missing when the body isn't ours, such as nginx's 502 page.
  readonly code: ApiErrorCode | undefined;

  constructor(status: number, code?: ApiErrorCode, message?: string) {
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

export type ErrorKey = ApiErrorCode | 'network' | 'unknown';

export const errorKey = (error: unknown): ErrorKey => {
  if (error instanceof NetworkError) {
    return 'network';
  }

  if (error instanceof ApiError) {
    return error.code ?? 'unknown';
  }

  return 'unknown';
};
