import { Module } from '@nestjs/common';
import { configModule } from './config/config.module.js';
import { databaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { LightModule } from './light/light.module.js';
import { MqttModule } from './mqtt/mqtt.module.js';
import { BoardModule } from './board/board.module.js';

@Module({
  imports: [
    configModule,
    databaseModule,
    AuthModule,
    UsersModule,
    LightModule,
    MqttModule,
    BoardModule,
  ],
})
export class AppModule {}
