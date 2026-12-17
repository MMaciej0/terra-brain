import { Module } from '@nestjs/common';
import { BoardService } from './board.service.js';
import { BoardController } from './board.controller.js';
import { MqttModule } from '../mqtt/mqtt.module.js';

@Module({
  imports: [MqttModule],
  providers: [BoardService],
  controllers: [BoardController],
})
export class BoardModule {}
