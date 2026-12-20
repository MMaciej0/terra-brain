import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../users/users.table.js';

@Injectable()
export class SessionAuth extends SessionCookieProvider<PublicUser> {
  constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate(session: SessionRecord): Promise<PublicUser | null> {
    const user = await this.usersService.findBy('id', Number(session.userId));
    if (!user) {
      return null;
    }

    const { password_hash: _password_hash, ...publicUser } = user;
    return publicUser;
  }
}
