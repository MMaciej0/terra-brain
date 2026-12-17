import { Body, Controller, HttpCode, Logger, Post } from '@nestjs/common';
import { LightService } from './light.service.js';
import {
  type SetLightBody,
  setLightBodySchema,
  lightStateMessageSchema,
  boardStatusMessageSchema,
} from './light.schemas.js';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller('light')
export class LightController {
  private readonly logger = new Logger(LightController.name);

  constructor(private readonly lightService: LightService) {}

  @Post('/set')
  @HttpCode(202)
  setLightState(@Body({ schema: setLightBodySchema }) body: SetLightBody) {
    this.lightService.sendCommand(body.state);
  }

  @EventPattern<string>('terra/light/state')
  handleLightState(@Payload() data: unknown) {
    const validated = lightStateMessageSchema.safeParse(data);

    if (!validated.success) {
      this.logger.warn(`Ignored invalid light state: ${JSON.stringify(data)}`);
      return;
    }

    this.lightService.updateState(validated.data.state);
  }

  @EventPattern<string>('terra/status')
  handleBoardStatus(@Payload() data: unknown) {
    const validated = boardStatusMessageSchema.safeParse(data);

    if (!validated.success) {
      this.logger.warn(`Ignored invalid board status: ${JSON.stringify(data)}`);
      return;
    }

    this.lightService.updateBoardStatus(validated.data.state);
  }
}
