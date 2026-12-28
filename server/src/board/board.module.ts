import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { BoardService } from './board.service.js';
import { BoardController } from './board.controller.js';
import { MqttModule } from '../mqtt/mqtt.module.js';
import { BoardGateway } from './board.gateway.js';

@Module({
  imports: [AuthModule, MqttModule],
  providers: [BoardService, BoardGateway],
  controllers: [BoardController],
  exports: [BoardService],
})
export class BoardModule {}
