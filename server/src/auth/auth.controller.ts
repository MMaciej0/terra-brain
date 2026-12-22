import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { PublicUser } from '../users/users.table.js';
import { type SignInBody, signInBodySchema } from '@terra-brain/contracts';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body({ schema: signInBodySchema }) body: SignInBody) {
    await this.authService.signIn(body);
  }

  @Get('me')
  getMe(@CurrentUser() user: PublicUser) {
    return user;
  }

  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    await this.authService.signOut();
  }
}
