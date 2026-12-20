import { z } from 'zod';
import { emailSchema } from '../common/schemas.js';

export const signInBodySchema = z.object({
  email: emailSchema,
  password: z.string(),
});

export type SignInBody = z.infer<typeof signInBodySchema>;
