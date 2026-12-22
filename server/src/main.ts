import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { type MicroserviceOptions, Transport } from '@nestjs/microservices';
import { type NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { ValidationFailedError } from './common/validation-failed.error.js';
import { type Env } from './config/env.schema.js';
import { runMigrations } from './database/migrate.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService<Env, true>);

  await runMigrations(config.get('DATABASE_URL', { infer: true }));

  app.setGlobalPrefix('api');
  // nginx (vps-edge) is the one proxy in front. Without this, every request seems to
  // come from nginx's IP, and all visitors would share one sign-in limit.
  app.set('trust proxy', 1);
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: (issues) =>
        ValidationFailedError.fromSchemaIssues(issues),
    }),
  );

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.MQTT,
    options: {
      url: config.get('MQTT_URL', { infer: true }),
    },
  });

  await app.startAllMicroservices();
  await app.listen(config.get('PORT', { infer: true }));
}

await bootstrap();
