import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from '../../src/app.module.js';
import { MQTT_CLIENT } from '../../src/mqtt/mqtt.constants.js';
import { Subject } from 'rxjs';
import { configureApp } from '../../src/app.setup.js';

export const createTestApp = async (): Promise<NestExpressApplication> => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(MQTT_CLIENT)
    .useValue({
      connect: vi.fn().mockResolvedValue(undefined),
      emit: vi.fn(),
      status: new Subject<string>(),
    })
    // The production cost is slow on purpose (~0.3 s per hash); tests don't need that.
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .compile();

  const app = moduleRef.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();
  return app;
};
