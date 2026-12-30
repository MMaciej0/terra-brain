import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import type { Response } from 'express';
import type { ApiErrorCode } from '@terra-brain/contracts';

const codeByStatus = new Map<number, ApiErrorCode>([
  [401, 'unauthorized'],
  [404, 'not_found'],
  [429, 'too_many_requests'],
]);

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter<HttpException> {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception.getStatus();

    response.status(status).json({
      code: codeByStatus.get(status) ?? 'http_error',
      message: exception.message,
    });
  }
}
