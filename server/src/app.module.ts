import { Module } from '@nestjs/common';
import { LightModule } from './light/light.module.js';
import { MqttModule } from './mqtt/mqtt.module.js';
import { BoardModule } from './board/board.module.js';

@Module({
  imports: [LightModule, MqttModule, BoardModule],
})
export class AppModule {}
