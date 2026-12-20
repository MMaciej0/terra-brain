import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { DrizzleSessionStore } from './drizzle-session.store.js';

const authenticationModule = AuthenticationModule.forRoot({
  session: {
    absoluteTtl: '30d',
    idleTtl: '7d',
  },
});

@Module({
  imports: [authenticationModule],
  providers: [DrizzleSessionStore],
})
export class AuthModule {}
