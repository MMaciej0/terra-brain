import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const createUserSchema = z.object({
  email: emailSchema,
  name: z
    .string()
    .trim()
    .transform((name) => name || null),
  password: z.string().min(12),
});

export type CreateUser = z.infer<typeof createUserSchema>;
