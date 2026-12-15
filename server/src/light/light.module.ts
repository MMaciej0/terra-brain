import { Module } from '@nestjs/common';
import { LightService } from './light.service.js';
import { LightController } from './light.controller.js';

@Module({
  providers: [LightService],
  controllers: [LightController]
})
export class LightModule {}
