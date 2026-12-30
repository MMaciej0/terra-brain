import { z } from 'zod';

export const apiErrorCodes = [
  'validation_failed',
  'invalid_credentials',
  'email_taken',
  'unauthorized',
  'not_found',
  'too_many_requests',
  'http_error',
  'internal_error',
] as const;

export type ApiErrorCode = (typeof apiErrorCodes)[number];

export const apiErrorSchema = z.object({
  code: z.enum(apiErrorCodes),
  message: z.string(),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
