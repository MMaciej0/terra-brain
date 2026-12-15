import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { LightModule } from './light/light.module.js';
import { MqttModule } from './mqtt/mqtt.module.js';

@Module({
  imports: [LightModule, MqttModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
