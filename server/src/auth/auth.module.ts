import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';

const authenticationModule = AuthenticationModule.forRoot({
  // TODO: session lifetimes from ADR-0004.
});

@Module({
  imports: [authenticationModule],
})
export class AuthModule {}
