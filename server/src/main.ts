import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { type MicroserviceOptions, Transport } from '@nestjs/microservices';
import { type NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { type Env } from './config/env.schema.js';
import { runMigrations } from './database/migrate.js';
import { configureApp } from './app.setup.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService<Env, true>);

  await runMigrations(config.get('DATABASE_URL', { infer: true }));

  configureApp(app);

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
