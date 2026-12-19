import { ConfigService } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { type Env } from '../config/env.schema.js';

export const databaseModule = DrizzleModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>) => ({
    drizzle,
    connection: config.get('DATABASE_URL', { infer: true }),
  }),
});
