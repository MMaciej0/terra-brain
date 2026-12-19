import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { LightModule } from './light/light.module.js';
import { MqttModule } from './mqtt/mqtt.module.js';
import { BoardModule } from './board/board.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { type Env, envSchema } from './config/env.schema.js';

const configModule = ConfigModule.forRoot({
  isGlobal: true,
  validationSchema: envSchema,
});

const drizzleModule = DrizzleModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>) => ({
    drizzle,
    connection: config.get('DATABASE_URL', { infer: true }),
  }),
});

@Module({
  imports: [
    configModule,
    drizzleModule,
    AuthModule,
    UsersModule,
    LightModule,
    MqttModule,
    BoardModule,
  ],
})
export class AppModule {}
