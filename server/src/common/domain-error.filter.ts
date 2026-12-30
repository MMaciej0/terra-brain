import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import type { ApiErrorCode } from '@terra-brain/contracts';
import { DomainError } from './domain-error.js';

const statusByCode = new Map<ApiErrorCode, number>([
  ['validation_failed', 400],
  ['invalid_credentials', 401],
  ['email_taken', 409],
]);

@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter<DomainError> {
  catch(error: DomainError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    response
      .status(statusByCode.get(error.code) ?? 500)
      .json({ code: error.code, message: error.message, ...error.details });
  }
}
