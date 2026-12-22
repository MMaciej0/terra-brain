import { Injectable } from '@nestjs/common';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import { InvalidCredentialsError } from './auth.errors.js';
import type { SignInBody } from '@terra-brain/contracts';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
  ) {}

  async signIn(body: SignInBody) {
    const user = await this.usersService.findBy('email', body.email);
    const passwordMatches = await this.passwordHasher.verify(
      body.password,
      user?.password_hash,
    );

    if (!user || !passwordMatches) {
      throw new InvalidCredentialsError();
    }

    await this.signInService.signIn(String(user.id));
  }

  async signOut() {
    await this.signInService.signOut();
  }
}
