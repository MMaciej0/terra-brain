import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { LightService } from './light.service.js';
import { type SetLightBody, setLightBodySchema } from './light.schemas.js';

@Controller('light')
export class LightController {
  constructor(private readonly lightService: LightService) {}

  @Post('/set')
  @HttpCode(202)
  setLightState(@Body({ schema: setLightBodySchema }) body: SetLightBody) {
    this.lightService.setState(body.state);
  }
}
