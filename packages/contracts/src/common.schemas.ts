import { z } from 'zod';
import type { ValidationMessage } from './validation-messages.js';

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('invalid_email' satisfies ValidationMessage));
