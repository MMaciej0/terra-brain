import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { configModule } from './config/config.module.js';
import { databaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { LightModule } from './light/light.module.js';
import { LightScheduleModule } from './light/schedule/light-schedule.module.js';
import { MqttModule } from './mqtt/mqtt.module.js';
import { BoardModule } from './board/board.module.js';
import { ClimateModule } from './climate/climate.module.js';
import { CatchAllFilter } from './common/catch-all.filter.js';
import { DomainErrorFilter } from './common/domain-error.filter.js';
import { HttpExceptionFilter } from './common/http-exception.filter.js';

@Module({
  imports: [
    configModule,
    databaseModule,
    AuthModule,
    UsersModule,
    LightModule,
    LightScheduleModule,
    MqttModule,
    BoardModule,
    ClimateModule,
    ScheduleModule.forRoot(),
  ],
  providers: [
    { provide: APP_FILTER, useClass: CatchAllFilter },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_FILTER, useClass: DomainErrorFilter },
  ],
})
export class AppModule {}
