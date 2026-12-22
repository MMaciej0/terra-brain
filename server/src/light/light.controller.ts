import { Controller, Logger } from '@nestjs/common';
import { LightService } from './light.service.js';
import { lightStateMessageSchema } from '@terra-brain/contracts';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller('light')
export class LightController {
  private readonly logger = new Logger(LightController.name);

  constructor(private readonly lightService: LightService) {}

  @EventPattern<string>('terra/light/state')
  handleLightState(@Payload() data: unknown) {
    const validated = lightStateMessageSchema.safeParse(data);

    if (!validated.success) {
      this.logger.warn(`Ignored invalid light state: ${JSON.stringify(data)}`);
      return;
    }

    this.lightService.updateState(validated.data.state);
  }
}
