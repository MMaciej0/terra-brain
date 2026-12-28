import { z } from 'zod';
import { emailSchema } from './common.schemas.js';
import type { ValidationMessage } from './validation-messages.js';

export const signInBodySchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'password_required' satisfies ValidationMessage),
});

export type SignInBody = z.infer<typeof signInBodySchema>;

// Dates arrive as ISO strings: JSON has no date type, so the server's Date is sent as text.
export const meResponseSchema = z.object({
  id: z.number().int(),
  email: z.email(),
  name: z.string().nullable(),
  created_at: z.iso.datetime(),
  updated_at: z.iso.datetime(),
});

export type MeResponse = z.infer<typeof meResponseSchema>;
