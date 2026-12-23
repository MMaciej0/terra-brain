import type { z } from 'zod';
import { apiErrorSchema } from '@terra-brain/contracts';
import { ApiError, ContractError, NetworkError } from './errors';

const API_PREFIX = '/api';
const TIMEOUT_MS = 10_000;

// Sign-in answers 200 and sign-out 204 with an empty body, so "no body" is undefined.
// A body that isn't valid JSON is undefined too, and the caller's schema rejects it.
const readBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const sendRequest = async (path: string, params: RequestInit = {}) => {
  const headers = new Headers(params.headers);
  if (params.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const signal = params.signal
    ? AbortSignal.any([params.signal, timeout])
    : timeout;

  try {
    const response = await fetch(`${API_PREFIX}${path}`, {
      ...params,
      headers,
      signal,
    });
    const body = await readBody(response);

    return { status: response.status, ok: response.ok, body };
  } catch (error) {
    // TypeError: offline, DNS, connection cut. TimeoutError: the server didn't answer in time.
    // An AbortError means the caller cancelled on purpose, so it is rethrown as is.
    if (
      error instanceof TypeError ||
      (error instanceof DOMException && error.name === 'TimeoutError')
    ) {
      throw new NetworkError({ cause: error });
    }

    throw error;
  }
};

const throwIfFailed = (status: number, ok: boolean, body: unknown) => {
  if (ok) {
    return;
  }

  const apiError = apiErrorSchema.safeParse(body);
  if (apiError.success) {
    throw new ApiError(status, apiError.data.code, apiError.data.message);
  }

  throw new ApiError(status);
};

export const apiFetch = async <T extends z.ZodType>(
  path: string,
  schema: T,
  params?: RequestInit,
): Promise<z.output<T>> => {
  const { status, ok, body } = await sendRequest(path, params);
  throwIfFailed(status, ok, body);

  const validatedBody = schema.safeParse(body);
  if (!validatedBody.success) {
    const { path: issuePath, message } = validatedBody.error.issues[0]!;

    throw new ContractError(issuePath.join('.'), message, {
      cause: validatedBody.error,
    });
  }

  return validatedBody.data;
};

export const apiSend = async (path: string, params?: RequestInit) => {
  const { status, ok, body } = await sendRequest(path, params);
  throwIfFailed(status, ok, body);
};
