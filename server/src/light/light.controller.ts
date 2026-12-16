import { Body, Controller, ParseEnumPipe, Post } from '@nestjs/common';
import { LightState } from './types.js';
import { LightService } from './light.service.js';

@Controller('light')
export class LightController {
  constructor(private readonly lightService: LightService) {}

  @Post('/set')
  setLightState(
    @Body('state', new ParseEnumPipe(LightState)) state: LightState,
  ) {
    return this.lightService.setState(state);
  }
}
