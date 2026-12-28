import { Module } from '@nestjs/common';
import { BoardService } from './board.service.js';
import { BoardController } from './board.controller.js';
import { MqttModule } from '../mqtt/mqtt.module.js';
import { BoardGateway } from './board.gateway.js';

@Module({
  imports: [MqttModule],
  providers: [BoardService, BoardGateway],
  controllers: [BoardController],
  exports: [BoardService],
})
export class BoardModule {}
