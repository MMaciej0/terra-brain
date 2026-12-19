import { Module } from '@nestjs/common';
import { configModule } from '../config/config.module.js';
import { databaseModule } from '../database/database.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [configModule, databaseModule, AuthModule, UsersModule],
})
export class CliModule {}
