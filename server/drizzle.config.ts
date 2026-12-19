import { defineConfig } from 'drizzle-kit';
import { envSchema } from './src/config/env.schema.js';

const validated = envSchema.pick({ DATABASE_URL: true }).parse(process.env);

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/**/*.table.ts',
  out: './drizzle',
  dbCredentials: { url: validated.DATABASE_URL },
});
