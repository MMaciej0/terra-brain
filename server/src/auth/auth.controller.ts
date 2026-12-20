import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { type SignInBody, signInBodySchema } from './auth.schemas.js';
import { AuthService } from './auth.service.js';
import { Public } from '@nestjs/authentication';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body({ schema: signInBodySchema }) body: SignInBody) {
    await this.authService.signIn(body);
  }
}
