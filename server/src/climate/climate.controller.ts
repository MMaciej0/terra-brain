import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ClimateService } from './climate.service.js';
import { climateReadingSchema } from '@terra-brain/contracts';

@Controller('climate')
export class ClimateController {
  private readonly logger = new Logger(ClimateController.name);

  constructor(private readonly climateService: ClimateService) {}

  @EventPattern<string>('terra/climate/top')
  handleReading(@Payload() data: unknown) {
    const validatedReading = climateReadingSchema.safeParse(data);

    if (!validatedReading.success) {
      this.logger.warn(
        `Ignored invalid climate reading: ${JSON.stringify(data)}`,
      );
      return;
    }

    this.climateService.updateReading(validatedReading.data);
  }
}
