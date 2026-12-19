import { ConfigModule } from '@nestjs/config';
import { envSchema } from './env.schema.js';

export const configModule = ConfigModule.forRoot({
  isGlobal: true,
  validationSchema: envSchema,
});
