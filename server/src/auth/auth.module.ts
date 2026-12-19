import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';

const authenticationModule = AuthenticationModule.forRoot({
  session: {
    absoluteTtl: '30d',
    idleTtl: '7d',
  },
});

@Module({
  imports: [authenticationModule],
})
export class AuthModule {}
