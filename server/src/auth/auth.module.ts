import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { minutes, normalizeIp, ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { DrizzleSessionStore } from './drizzle-session.store.js';
import { UsersModule } from '../users/users.module.js';
import { SessionAuth } from './session-auth.provider.js';
import { SessionSocketsGateway } from './session-sockets.gateway.js';
import { SocketAuthService } from './socket-auth.service.js';
import { accountEmail } from './account-email.js';

const authenticationModule = AuthenticationModule.forRoot({
  session: {
    absoluteTtl: '30d',
    idleTtl: '7d',
  },
});

const signInThrottlerModule = ThrottlerModule.forRoot([
  { name: 'default', ttl: minutes(15), limit: 30 },
  {
    name: 'account',
    ttl: minutes(15),
    limit: 5,
    skipIf: (context) => !accountEmail(context.switchToHttp().getRequest()),
    getTracker: (req) => `${accountEmail(req)}|${normalizeIp(req.ip)}`,
  },
]);

@Module({
  imports: [authenticationModule, UsersModule, signInThrottlerModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    DrizzleSessionStore,
    SessionAuth,
    SessionSocketsGateway,
    SocketAuthService,
  ],
  exports: [SocketAuthService],
})
export class AuthModule {}
