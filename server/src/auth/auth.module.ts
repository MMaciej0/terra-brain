import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { DrizzleSessionStore } from './drizzle-session.store.js';
import { UsersModule } from '../users/users.module.js';
import { SessionAuth } from './session-auth.provider.js';
import { SessionSocketsGateway } from './session-sockets.gateway.js';

const authenticationModule = AuthenticationModule.forRoot({
  session: {
    absoluteTtl: '30d',
    idleTtl: '7d',
  },
});

@Module({
  imports: [authenticationModule, UsersModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    DrizzleSessionStore,
    SessionAuth,
    SessionSocketsGateway,
  ],
})
export class AuthModule {}
