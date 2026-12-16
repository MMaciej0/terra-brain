import { Body, Controller, Post } from '@nestjs/common';
import { LightService } from './light.service.js';
import { type SetLightBody, setLightBodySchema } from './light.schemas.js';

@Controller('light')
export class LightController {
  constructor(private readonly lightService: LightService) {}

  @Post('/set')
  setLightState(@Body({ schema: setLightBodySchema }) body: SetLightBody) {
    return this.lightService.setState(body.state);
  }
}
