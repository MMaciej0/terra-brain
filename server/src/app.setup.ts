import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationFailedError } from './common/validation-failed.error.js';

export const configureApp = (app: NestExpressApplication): void => {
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
};
